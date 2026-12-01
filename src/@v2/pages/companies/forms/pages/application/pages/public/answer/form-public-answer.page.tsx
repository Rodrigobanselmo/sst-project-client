import type { FormSimulationExperience } from './form-simulation.types';
import { Box, Typography } from '@mui/material';
import { SButton } from '@v2/components/atoms/SButton/SButton';
import { SFlex } from '@v2/components/atoms/SFlex/SFlex';
import { SText } from '@v2/components/atoms/SText/SText';
import { SSpeakButton } from '@v2/components/atoms/SSpeakButton/SSpeakButton';
import { SForm } from '@v2/components/forms/providers/SFormProvide';
import { FormQuestionReadModel } from '@v2/models/form/models/shared/form-question-read.model';
import { FormAnswerFieldControlled } from '@v2/pages/companies/forms/pages/application/pages/public/answer/components/FormAnswerField/FormAnswerFieldControlled';
import { useMutateSubmitFormAnswer } from '@v2/services/forms/form-answer/submit-form-answer/hooks/useMutateSubmitFormAnswer';
import { useFetchPublicFormApplication } from '@v2/services/forms/form-application/public-form-application/hooks/useFetchPublicFormApplication';
import {
  STBoxLoading,
  STLoadLogoSimpleIcon,
} from 'layouts/default/loading/styles';
import { useRouter } from 'next/router';
import { useRef, useState, useCallback, useEffect } from 'react';
import { useForm } from 'react-hook-form';
import { useActiveTimeTracker } from '@v2/hooks/useActiveTimeTracker';
import { FormAccessDenied } from './components/FormAccessDenied/FormAccessDenied';
import { HtmlContentRenderer } from './components/HtmlContentRenderer/FormAnswerFieldControlled';
import { FormQuestionOptionReadModel } from '@v2/models/form/models/shared/form-question-option-read.model';
import { FormAnswerData } from '@v2/services/forms/form-answer/submit-form-answer/service/submit-form-answer.service';
import { FormQuestionTypeEnum } from '@v2/models/form/enums/form-question-type.enum';
import { FormIdentifierTypeEnum } from '@v2/models/form/enums/form-identifier-type.enum';
import { HierarchyTypeEnum } from '@v2/models/security/enums/hierarchy-type.enum';
import { PageRoutes } from '@v2/constants/pages/routes';
import {
  buildIdentifiedSectorFieldValue,
  canPersistPublicFormDraft,
  getPublicFormDraftStorageKey,
  resolvePublicFormDraftRestore,
} from './public-form-draft-storage';

const THANK_YOU_REDIRECT_MS = 10_000;

const buildPublicFormStartPath = ({
  applicationId,
  testingOnly,
  encryptQuery,
}: {
  applicationId: string;
  testingOnly?: boolean;
  encryptQuery: string | string[] | undefined;
}) => {
  const encryptToken = Array.isArray(encryptQuery)
    ? encryptQuery[0]
    : encryptQuery;
  const hadAuthenticatedSession = Boolean(
    encryptToken && String(encryptToken).length > 0,
  );

  if (testingOnly) {
    return PageRoutes.FORMS.PUBLIC_FORM_ANSWER.TESTING.replace(
      '[id]',
      applicationId,
    );
  }
  if (hadAuthenticatedSession) {
    return PageRoutes.FORMS.PUBLIC_FORM_ANSWER.LOGIN.replace(
      '[id]',
      applicationId,
    );
  }
  return PageRoutes.FORMS.PUBLIC_FORM_ANSWER.NORMAL.replace(
    '[id]',
    applicationId,
  );
};

interface FormAnswers {
  [questionId: string]:
    | FormQuestionOptionReadModel
    | string
    | { id: string; text?: string; value?: string };
}

const VALIDATE_STRING_REQUIRED_FIELDS = [
  FormQuestionTypeEnum.SHORT_TEXT,
  FormQuestionTypeEnum.LONG_TEXT,
];
const VALIDATE_SYSTEM_REQUIRED_FIELDS = [FormIdentifierTypeEnum.SECTOR];

// Helper function to transform sector hierarchies (same as in FormAnswerFieldControlled)
const transformSectorHierarchies = (
  hierarchies: {
    id: string;
    name: string;
    type: HierarchyTypeEnum;
    parentId: string;
  }[],
) => {
  // Create a map of hierarchies by ID for quick lookup
  const hierarchyMap = new Map(
    hierarchies.map((hierarchy) => [hierarchy.id, hierarchy]),
  );

  // Function to build hierarchy chain by following parentId
  const buildHierarchyChain = (hierarchyId: string): string[] => {
    const chain: string[] = [];
    let currentHierarchy = hierarchyMap.get(hierarchyId);

    while (currentHierarchy) {
      // Only add to chain if it's not a SUB_SECTOR
      if (currentHierarchy.type !== HierarchyTypeEnum.SUB_SECTOR) {
        chain.unshift(currentHierarchy.name); // Add to beginning of array
      }
      currentHierarchy = currentHierarchy.parentId
        ? hierarchyMap.get(currentHierarchy.parentId)
        : undefined;
    }

    return chain;
  };

  // Filter hierarchies to only include SECTOR type and transform them
  return hierarchies
    .filter((hierarchy) => hierarchy.type === HierarchyTypeEnum.SECTOR)
    .map((hierarchy) => {
      const hierarchyChain = buildHierarchyChain(hierarchy.id);
      const concatenatedName = hierarchyChain.join(' > ');

      return {
        id: hierarchy.id,
        text: concatenatedName,
        value: hierarchy.id,
      };
    })
    .sort((a, b) => a.text.localeCompare(b.text));
};

export const PublicFormAnswerPage = ({
  testingOnly,
  simulation,
}: {
  testingOnly?: boolean;
  simulation?: FormSimulationExperience;
}) => {
  const router = useRouter();
  const applicationId = simulation?.data.id || (router.query.id as string);
  const [currentStep, setCurrentStep] = useState(0);
  const [isFormSubmitted, setIsFormSubmitted] = useState(false);
  const [lastSavedTime, setLastSavedTime] = useState<Date | null>(null);
  const scrollContainerRef = useRef<HTMLDivElement>(null);

  // Initialize active time tracker
  const timeTracker = useActiveTimeTracker({
    inactivityThreshold: 30000, // 30 seconds of inactivity
    autoStart: true,
  });

  const publicQuery = useFetchPublicFormApplication(
    {
      applicationId,
      encrypt: router.query?.encrypt as string,
    },
    { enabled: !simulation },
  );
  const {
    publicFormApplication,
    options,
    isPublic,
    isTesting,
    hierarchyId,
    employeeId,
    isLoading,
    hasAlreadyAnswered,
  } = simulation
    ? {
        publicFormApplication: simulation.data,
        options: simulation.options,
        isPublic: true,
        isTesting: false,
        hierarchyId: undefined,
        employeeId: undefined,
        isLoading: false,
        hasAlreadyAnswered: false,
      }
    : publicQuery;
  const restoredIdentityRef = useRef<string | null>(null);
  const participantIdentity = `${applicationId}::${employeeId ?? 'anonymous'}`;
  const isIdentifiedSession = Boolean(router.query?.encrypt);

  const getCanAccess = () => {
    if (simulation) return true;
    if (testingOnly) {
      return isTesting;
    }
    return isPublic;
  };

  const submitMutation = useMutateSubmitFormAnswer();

  const form = useForm<FormAnswers>({
    defaultValues: {},
  });

  const saveFormState = useCallback(() => {
    if (simulation || !applicationId) return;
    if (
      !canPersistPublicFormDraft({
        employeeId,
        isIdentifiedSession,
      })
    ) {
      return;
    }

    const formData = form.getValues();
    const formState = {
      answers: formData,
      currentStep,
      timestamp: Date.now(),
    };

    try {
      localStorage.setItem(
        getPublicFormDraftStorageKey(applicationId, employeeId),
        JSON.stringify(formState),
      );
      setLastSavedTime(new Date());
    } catch (error) {
      console.warn('Failed to save form state to localStorage:', error);
    }
  }, [
    simulation,
    applicationId,
    currentStep,
    employeeId,
    form,
    isIdentifiedSession,
  ]);

  const restoreFormState = useCallback(() => {
    if (simulation || !applicationId) return;

    try {
      const identityKey = getPublicFormDraftStorageKey(
        applicationId,
        employeeId,
      );
      const legacyKey = getPublicFormDraftStorageKey(applicationId);
      const plan = resolvePublicFormDraftRestore({
        applicationId,
        employeeId,
        identityRaw: localStorage.getItem(identityKey),
        legacyRaw: localStorage.getItem(legacyKey),
      });

      Object.entries(plan.answers).forEach(([key, value]) => {
        if (value) {
          form.setValue(key, value as any);
        }
      });

      if (typeof plan.currentStep === 'number') {
        setCurrentStep(plan.currentStep);
      }
    } catch (error) {
      console.warn('Failed to restore form state from localStorage:', error);
    }
  }, [simulation, applicationId, employeeId, form]);

  const clearFormState = useCallback(() => {
    if (simulation || !applicationId) return;
    if (
      !canPersistPublicFormDraft({
        employeeId,
        isIdentifiedSession,
      })
    ) {
      return;
    }

    try {
      localStorage.removeItem(
        getPublicFormDraftStorageKey(applicationId, employeeId),
      );
    } catch (error) {
      console.warn('Failed to clear form state from localStorage:', error);
    }
  }, [simulation, applicationId, employeeId, isIdentifiedSession]);

  useEffect(() => {
    if (!publicFormApplication || !applicationId) {
      return;
    }

    if (restoredIdentityRef.current !== participantIdentity) {
      form.reset({});
      setCurrentStep(0);
      restoredIdentityRef.current = participantIdentity;
    }

    restoreFormState();
  }, [
    applicationId,
    form,
    participantIdentity,
    publicFormApplication,
    restoreFormState,
  ]);

  // Save form state whenever form values or current step changes
  useEffect(() => {
    if (publicFormApplication && applicationId) {
      const subscription = form.watch(() => {
        saveFormState();
      });
      return () => subscription.unsubscribe();
    }
  }, [form, publicFormApplication, applicationId, saveFormState]);

  // Save form state when current step changes
  useEffect(() => {
    if (publicFormApplication && applicationId) {
      saveFormState();
    }
  }, [currentStep, publicFormApplication, applicationId, saveFormState]);

  // After definitive success only: return to form entry (login or public start)
  // for shared devices. Never runs unless isFormSubmitted is true (set only after
  // successful submitMutation.mutateAsync).
  useEffect(() => {
    if (simulation || !isFormSubmitted || !applicationId) {
      return;
    }

    const destination = buildPublicFormStartPath({
      applicationId,
      testingOnly,
      encryptQuery: router.query.encrypt,
    });

    const timeoutId = window.setTimeout(() => {
      void router.replace(destination);
    }, THANK_YOU_REDIRECT_MS);

    return () => {
      window.clearTimeout(timeoutId);
    };
  }, [
    simulation,
    isFormSubmitted,
    applicationId,
    router,
    testingOnly,
    router.query.encrypt,
  ]);

  useEffect(() => {
    if (hierarchyId && publicFormApplication?.groups && options?.hierarchies) {
      const firstSectorQuestion = publicFormApplication.groups
        .flatMap((group) => group.questions)
        .find(
          (question) =>
            question.details.identifierType === FormIdentifierTypeEnum.SECTOR,
        );

      if (firstSectorQuestion) {
        const matchingOption = buildIdentifiedSectorFieldValue({
          hierarchyId,
          sectorOptions: transformSectorHierarchies(options.hierarchies),
        });

        form.setValue(firstSectorQuestion.id, matchingOption);
      }
    }
  }, [hierarchyId, publicFormApplication, options, form]);

  const totalSteps = publicFormApplication?.groups?.length || 0;
  const currentGroup = publicFormApplication?.groups?.[currentStep];
  const canAccess = getCanAccess();

  const scrollToFirstError = useCallback(() => {
    // Get the first error field
    const errors = form.formState.errors;
    const firstErrorField = Object.keys(errors).find((key) => key !== 'root');

    if (firstErrorField) {
      // Find the element with the error field ID
      const errorElement = document.getElementById(
        `question-${firstErrorField}`,
      );
      if (errorElement && scrollContainerRef.current) {
        // Calculate the position to scroll to (with some offset for better visibility)
        const elementTop = errorElement.offsetTop;
        const offset = 100; // Offset from top for better visibility
        const scrollTop = elementTop - offset;

        // Multiple approaches for Safari compatibility
        scrollContainerRef.current.scrollTo({
          top: scrollTop,
          behavior: 'smooth',
        });

        // Fallback for Safari with requestAnimationFrame
        requestAnimationFrame(() => {
          if (scrollContainerRef.current) {
            scrollContainerRef.current.scrollTo({
              top: scrollTop,
              behavior: 'smooth',
            });
          }
        });
      }
    }
  }, [form.formState.errors]);

  const scrollToTop = useCallback(() => {
    // Multiple approaches to ensure scrolling works on Safari/iPhone
    if (scrollContainerRef.current) {
      // Method 1: Direct scrollTo with smooth behavior
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });

      // Method 2: Fallback for Safari - use requestAnimationFrame for better timing
      requestAnimationFrame(() => {
        if (scrollContainerRef.current) {
          scrollContainerRef.current.scrollTo({ top: 0, behavior: 'smooth' });
        }
      });
    }

    // Method 3: Additional fallback - scroll the window itself (for mobile Safari)
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }, []);

  const handleNext = () => {
    if (currentStep < totalSteps - 1) {
      const nextStep = currentStep + 1;
      setCurrentStep(nextStep);

      // Use setTimeout to ensure the DOM has updated before scrolling
      setTimeout(() => {
        scrollToTop();
      }, 50);
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      form.clearErrors();
      const prevStep = currentStep - 1;
      setCurrentStep(prevStep);
    }
  };

  const onSubmit = async () => {
    const data = form.getValues();
    form.clearErrors();

    // Validate required fields for current group only.
    // SECTOR fields auto-populated via hierarchyId are hidden in the UI (see render
    // loop below) — exclude them so we don't fail validation on a field the user
    // cannot interact with.
    const currentGroupQuestions = currentGroup?.questions || [];
    const requiredQuestions = currentGroupQuestions.filter((question) => {
      if (!question.required) return false;
      if (
        question.details.identifierType === FormIdentifierTypeEnum.SECTOR &&
        hierarchyId
      ) {
        return false;
      }
      return true;
    });

    const missingRequiredFields: string[] = [];

    const allQuestions =
      publicFormApplication?.groups?.flatMap((group) => group.questions) || [];

    requiredQuestions.forEach((question) => {
      const fieldValue = data[question.id];
      let isError = false;

      if (VALIDATE_STRING_REQUIRED_FIELDS.includes(question.details.type)) {
        isError =
          !fieldValue ||
          (typeof fieldValue === 'string' && fieldValue.trim() === '');
      } else {
        if (Array.isArray(fieldValue)) {
          isError = fieldValue.length === 0;
        } else {
          isError =
            !fieldValue || (typeof fieldValue === 'object' && !fieldValue.id);
        }
      }

      if (isError) {
        missingRequiredFields.push(question.details.text || question.id);
        form.setError(question.id, {
          message: 'Este campo é obrigatório',
        });
      }
    });

    if (missingRequiredFields.length > 0) {
      form.setError('root', {
        message: `Campos obrigatórios não preenchidos: ${missingRequiredFields.join(', ')}`,
      });

      // Scroll to the first error field after a short delay to ensure errors are set
      setTimeout(() => {
        scrollToFirstError();
      }, 100);

      return;
    }

    // If this is the last step, submit the form
    if (currentStep === totalSteps - 1) {
      if (simulation) {
        const activeSeconds = timeTracker.getActiveTimeInSeconds();
        timeTracker.stop();
        simulation.onComplete(activeSeconds);
        setIsFormSubmitted(true);
        scrollToTop();
        return;
      }
      const answersArray = Object.entries(data).map<FormAnswerData>(
        ([questionId, value]) => {
          const question = allQuestions?.find((q) => q.id === questionId);

          if (!question?.details.type) {
            return { questionId, value: undefined };
          }
          if (
            VALIDATE_SYSTEM_REQUIRED_FIELDS.includes(
              question.details.identifierType,
            )
          ) {
            return {
              questionId,
              value:
                typeof value === 'object' && value?.id ? value.id : undefined,
            };
          } else if (
            VALIDATE_STRING_REQUIRED_FIELDS.includes(question.details.type)
          ) {
            return {
              questionId,
              value: typeof value === 'string' ? value : undefined,
            };
          } else if (Array.isArray(value) && value.length > 0 && value[0]?.id) {
            return {
              questionId,
              optionIds: value.map((v: any) => v.id),
            };
          } else {
            return {
              questionId,
              optionIds:
                typeof value === 'object' && value?.id ? [value.id] : undefined,
            };
          }
        },
      );

      try {
        // Stop time tracking and get final time
        const totalTimeSpent = timeTracker.getActiveTimeInSeconds();
        timeTracker.stop();

        await submitMutation.mutateAsync({
          applicationId: applicationId as string,
          answers: answersArray,
          timeSpent: totalTimeSpent,
          encryptedEmployeeId: router.query?.encrypt as string,
        });

        // Clear saved form state after successful submission
        clearFormState();

        // Show thank you page
        setIsFormSubmitted(true);
        scrollToTop();
      } catch (error) {
        console.error('Error submitting form:', error);
        form.setError('root', {
          message: 'Erro ao enviar formulário. Tente novamente.',
        });

        // Scroll to top to show the error message
        scrollToTop();
      }
    } else {
      // Move to next step
      handleNext();
    }
  };

  if (isLoading) {
    return (
      <Box
        sx={{
          height: simulation ? 'min(78vh, 900px)' : '100vh',
          width: '100vw',
          display: 'flex',
          justifyContent: 'center',
          alignItems: 'center',
        }}
      >
        <STBoxLoading>
          <STLoadLogoSimpleIcon />
        </STBoxLoading>
      </Box>
    );
  }

  if (hasAlreadyAnswered) {
    return (
      <Box
        sx={{
          backgroundColor: simulation ? 'background.default' : 'gray.100',
          height: simulation ? 'min(78vh, 900px)' : '100vh',
          overflow: 'auto',
        }}
      >
        <Box style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
          <Box
            sx={{
              backgroundColor: simulation ? 'background.paper' : '#ffffff',
              padding: 12,
              borderRadius: 1,
              marginBottom: 2,
              borderTop: '4px solid #ff9800',
              textAlign: 'center',
            }}
          >
            <Box sx={{ marginBottom: 8 }}>
              <Typography
                variant="h1"
                sx={{
                  fontSize: 48,
                  color: '#ff9800',
                  marginBottom: 4,
                }}
              >
                ⚠️
              </Typography>
              <SText
                variant="h1"
                fontSize={28}
                sx={{
                  color: simulation ? 'text.main' : '#333',
                  fontWeight: 600,
                  marginBottom: 8,
                }}
              >
                Formulário já respondido
              </SText>
              <SText
                fontSize={16}
                sx={{
                  color: simulation ? 'text.medium' : '#666',
                  marginBottom: 12,
                  lineHeight: 1.6,
                }}
              >
                Você já respondeu a este formulário anteriormente. Não é
                possível enviar uma nova resposta.
              </SText>
              <SText
                fontSize={14}
                sx={{
                  color: simulation ? 'text.light' : '#888',
                  fontStyle: 'italic',
                }}
              >
                Se você acredita que isso é um erro, entre em contato com o
                administrador.
              </SText>
            </Box>
          </Box>
        </Box>
      </Box>
    );
  }

  if (!canAccess) {
    return <FormAccessDenied />;
  }

  if (!publicFormApplication) {
    return (
      <div style={{ padding: '20px', textAlign: 'center' }}>
        Formulário não encontrado
      </div>
    );
  }

  // Show thank you page after successful submission
  if (isFormSubmitted) {
    return (
      <Box
        sx={{
          backgroundColor: simulation ? 'background.default' : 'gray.100',
          height: simulation ? 'min(78vh, 900px)' : '100vh',
          overflow: 'auto',
        }}
      >
        <Box style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
          <Box
            sx={{
              backgroundColor: simulation ? 'background.paper' : '#ffffff',
              padding: 12,
              borderRadius: 1,
              marginBottom: 2,
              borderTop: '4px solid #4caf50',
              textAlign: 'center',
            }}
          >
            <Box sx={{ marginBottom: 8 }}>
              <Typography
                variant="h1"
                sx={{
                  fontSize: 48,
                  color: '#4caf50',
                  marginBottom: 4,
                }}
              >
                ✓
              </Typography>
              <SText
                variant="h1"
                fontSize={28}
                sx={{
                  color: simulation ? 'text.main' : '#333',
                  fontWeight: 600,
                  marginBottom: 8,
                }}
              >
                Obrigado!
              </SText>
              <SText
                fontSize={16}
                sx={{
                  color: simulation ? 'text.medium' : '#666',
                  marginBottom: 12,
                  lineHeight: 1.6,
                }}
              >
                {simulation
                  ? 'Simulado concluído. Nenhuma resposta foi enviada ou registrada na campanha.'
                  : 'Seu formulário foi enviado com sucesso. Agradecemos por dedicar seu tempo para responder às nossas perguntas.'}
              </SText>
              <SText
                fontSize={14}
                sx={{
                  color: simulation ? 'text.medium' : '#666',
                  lineHeight: 1.6,
                }}
              >
                {simulation
                  ? 'Confira o tempo do simulado acima. Você pode reiniciar para experimentar o formulário novamente.'
                  : 'Você não precisa fazer mais nada. O sistema retornará automaticamente à tela inicial.'}
              </SText>
            </Box>
          </Box>
        </Box>
      </Box>
    );
  }

  const sectionTitle =
    currentStep !== 0
      ? currentGroup?.name || publicFormApplication.name
      : publicFormApplication.name;

  return (
    <Box
      ref={scrollContainerRef}
      sx={{
        backgroundColor: simulation ? 'background.default' : 'gray.100',
        height: simulation ? 'min(78vh, 900px)' : '100vh',
        overflow: 'auto',
        ...(simulation && {
          '& .MuiFormControlLabel-label': { color: 'text.main' },
        }),
        // Safari-specific scroll improvements
        WebkitOverflowScrolling: 'touch',
        scrollBehavior: 'smooth',
        position: 'relative',
      }}
    >
      <Box style={{ maxWidth: '800px', margin: '0 auto', padding: '20px' }}>
        <SForm form={form}>
          <SFlex direction="column" gap={10}>
            {currentGroup && (
              <Box
                sx={{
                  backgroundColor: simulation ? 'background.paper' : '#ffffff',
                  padding: 12,
                  borderRadius: 1,
                  marginBottom: 2,
                  borderTop: '4px solid #1976d2',
                }}
              >
                {isTesting && (
                  <Box
                    sx={{
                      backgroundColor: '#fff3cd',
                      border: '1px solid #ffeaa7',
                      borderRadius: 1,
                      padding: 4,
                      marginBottom: 8,
                    }}
                  >
                    <SText
                      color="warning.main"
                      fontSize={14}
                      sx={{ fontWeight: 600 }}
                    >
                      🧪 Modo de Teste - Este formulário está em modo de teste
                    </SText>
                  </Box>
                )}
                <SText
                  variant="h1"
                  fontSize={24}
                  sx={{
                    color: simulation ? 'text.main' : '#333',
                    fontWeight: 600,
                    marginBottom: 12,
                  }}
                >
                  {sectionTitle}
                </SText>
                {currentGroup.description && (
                  <HtmlContentRenderer
                    useThemeTextColor={!!simulation}
                    content={currentGroup.description}
                    fontSize={14}
                  />
                )}
              </Box>
            )}

            {currentGroup?.questions.map((question: FormQuestionReadModel) => {
              const fieldError = form.formState.errors[question.id];

              // Hide the entire question box if it's a SECTOR field with hierarchyId from backend
              if (
                question.details.identifierType ===
                  FormIdentifierTypeEnum.SECTOR &&
                hierarchyId
              ) {
                return null;
              }

              return (
                <Box
                  key={question.id}
                  id={`question-${question.id}`}
                  sx={{
                    backgroundColor: simulation ? 'background.paper' : '#ffffff',
                    padding: 12,
                    borderRadius: 2,
                    position: 'relative',
                    border: fieldError ? '1px solid' : 'none',
                    borderColor: fieldError ? 'error.main' : 'transparent',
                  }}
                >
                  {question.required && (
                    <SText
                      color="error.main"
                      fontSize={18}
                      sx={{ position: 'absolute', top: 15, right: 45 }}
                    >
                      *
                    </SText>
                  )}
                  {/* Speak button for accessibility - reads question aloud */}
                  <Box sx={{ position: 'absolute', top: 10, right: 10 }}>
                    <SSpeakButton
                      text={question.details.text}
                      size="medium"
                      tooltip="Ouvir pergunta"
                    />
                  </Box>
                  <Box sx={{ pr: 10 }}>
                    <HtmlContentRenderer
                      useThemeTextColor={!!simulation}
                      content={question.details.text}
                      mb={6}
                    />
                  </Box>
                  <FormAnswerFieldControlled
                    question={question}
                    name={question.id}
                    options={options}
                  />
                </Box>
              );
            })}

            {/* Error message display */}
            {form.formState.errors.root && (
              <Box
                sx={{
                  backgroundColor: simulation ? 'background.paper' : '#ffebee',
                  border: '1px solid #f44336',
                  borderRadius: 1,
                  padding: 3,
                  marginTop: 2,
                }}
              >
                <SText
                  color="error.main"
                  fontSize={14}
                  sx={{ fontWeight: 600 }}
                >
                  Campos obrigatórios não preenchidos ou preenchidos
                  incorretamente.
                </SText>
              </Box>
            )}

            {/* Navigation buttons */}
            <Box
              sx={{
                display: 'flex',
                justifyContent: 'space-between',
                marginTop: 3,
                gap: 2,
              }}
            >
              <SButton
                onClick={handlePrevious}
                disabled={currentStep === 0}
                text="Anterior"
                color="normal"
                minWidth={120}
              />

              <SButton
                onClick={onSubmit}
                loading={submitMutation.isPending}
                disabled={submitMutation.isPending}
                text={
                  currentStep === totalSteps - 1
                    ? simulation
                      ? 'Concluir simulado'
                      : 'Enviar Resposta'
                    : 'Próximo'
                }
                color="primary"
                minWidth={120}
              />
            </Box>

            {/* Step indicator text */}
            <Box
              sx={{
                textAlign: 'center',
                marginTop: 2,
                marginBottom: [20, 20, 0],
              }}
            >
              <Typography variant="body2" color="text.secondary">
                Passo {currentStep + 1} de {totalSteps}
              </Typography>
              {lastSavedTime && (
                <Typography
                  variant="caption"
                  color="text.secondary"
                  sx={{ display: 'block', marginTop: 1 }}
                >
                  Progresso salvo automaticamente às{' '}
                  {lastSavedTime.toLocaleTimeString()}
                </Typography>
              )}
            </Box>
          </SFlex>
        </SForm>
      </Box>
    </Box>
  );
};
