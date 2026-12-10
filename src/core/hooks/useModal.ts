/* eslint-disable @typescript-eslint/no-explicit-any */
import { useCallback } from 'react';
import { useStore } from 'react-redux';

import clone from 'clone';

import {
  ICurrentModal,
  setModalName,
  setPileModalName,
} from '../../store/reducers/modal/modalSlice';
import { useAppDispatch } from './useAppDispatch';
import { nextModalStack } from './modal-stack.util';

/**
 * @deprecated
 * This method is deprecated and has been replaced by newMethod()
 */
export const useModal = () => {
  const dispatch = useAppDispatch();
  const store = useStore<any>();

  const setCurrentModal = useCallback(
    (modalName: ICurrentModal[]) => {
      dispatch(setModalName(modalName));
    },
    [dispatch],
  );

  const setPileModal = useCallback(
    (pile: ICurrentModal[]) => {
      dispatch(setPileModalName(pile));
    },
    [dispatch],
  );

  const removeByNameLastOpenModal = (name: string, array: ICurrentModal[]) => {
    const reversePrev = [...array].reverse();
    const indexToRemove = reversePrev.findIndex((item) => item.name === name);
      if (indexToRemove !== -1) {
        reversePrev.splice(indexToRemove, 1);
        if (reversePrev?.[0]) {
          const data = {
            ...(reversePrev[0]?.data || {}),
            passBack: true,
          };

          reversePrev[0] = { ...reversePrev[0], data };
        }

        return [...reversePrev.reverse()];
      }

    return array;
  };

  const onCloseAllModals = useCallback(() => {
    setCurrentModal([]);
    setPileModal([]);
  }, [setCurrentModal, setPileModal]);

  const onCloseModal = useCallback(
    (name?: string, data?: any) => {
      const registerStackModal = store.getState().modal
        .pileModal as ICurrentModal[];
      const currentModal = store.getState().modal
        .currentModal as ICurrentModal[];

      if (registerStackModal.length === 0) {
        setCurrentModal([]);
        return setPileModal([]);
      }

      let newPile = [...registerStackModal.slice(0, -1)].map((p) => {
        if (!p?.data?.passBack) return p;
        const pcopy = clone(p);
        delete pcopy.data.passBack;
        return pcopy;
      });
      let newCurrentModal = [...currentModal.slice(0, -1)];

      if (name) {
        newPile = removeByNameLastOpenModal(name, registerStackModal);
        newCurrentModal = removeByNameLastOpenModal(name, currentModal);
      }

      const lastModalInPile = newPile[newPile.length - 1];
      const lastCurrentModal = newCurrentModal[newCurrentModal.length - 1];

      if (lastModalInPile && lastCurrentModal?.name !== lastModalInPile?.name) {
        // Fechar sem payload não pode apagar o editor que estava na pilha.
        // Sem isso, um GSE em edição volta como formulário vazio de criação.
        const restored =
          data === undefined
            ? lastModalInPile
            : { ...lastModalInPile, data };
        newCurrentModal = [...newCurrentModal, restored];
      }

      setCurrentModal(newCurrentModal);
      return setPileModal(newPile);
    },
    [setCurrentModal, setPileModal, store],
  );

  const onOpenModal = useCallback(
    <T>(name: string, data?: T) => {
      const registerStackModal = store.getState().modal
        .pileModal as ICurrentModal[];

      const currentModal = store.getState().modal
        .currentModal as ICurrentModal[];

      if (!currentModal.find((modal) => modal.name == name)) {
        setPileModal([...registerStackModal, { name, data }]);
        setCurrentModal([{ name, data }]);
      }
    },
    [setCurrentModal, setPileModal, store],
  );

  const onStackOpenModal = useCallback(
    <T>(name: string, data?: T) => {
      const registerStackModal = store.getState().modal
        .pileModal as ICurrentModal[];
      const currentModal = store.getState().modal
        .currentModal as ICurrentModal[];
      if (!currentModal.find((modal) => modal.name == name)) {
        setPileModal([...registerStackModal, { name, data }]);
        setCurrentModal([...currentModal, { name, data }]);
      }
    },
    [setCurrentModal, setPileModal, store],
  );

  const onOpenOrReplaceModal = useCallback(
    <T>(name: string, data?: T) => {
      const registerStackModal = store.getState().modal
        .pileModal as ICurrentModal[];
      const currentModal = store.getState().modal
        .currentModal as ICurrentModal[];
      const next = nextModalStack(currentModal, registerStackModal, name, data);
      setPileModal(next.pile);
      setCurrentModal(next.current);
    },
    [setCurrentModal, setPileModal, store],
  );

  const getIsOpenModal = useCallback(
    (name: string) => {
      const currentModal = store.getState().modal.currentModal as string[];
      if (currentModal.includes(name)) return true;
      return false;
    },
    [store],
  );

  const getStackModal = useCallback(() => {
    return store.getState().modal.pileModal as ICurrentModal[];
  }, [store]);

  return {
    getIsOpenModal,
    onOpenModal,
    onCloseModal,
    onCloseAllModals,
    onStackOpenModal,
    onOpenOrReplaceModal,
    getStackModal,
  };
};
