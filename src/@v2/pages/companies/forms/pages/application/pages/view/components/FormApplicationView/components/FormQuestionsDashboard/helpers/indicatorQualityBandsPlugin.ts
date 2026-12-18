import type { Plugin, RadialLinearScale } from 'chart.js';
import { INDICATOR_QUALITY_BANDS } from './form-indicator-quality.util';

export const createIndicatorQualityBandsPlugin = (coloredBackground: boolean): Plugin<'radar'> => ({
    id: 'indicatorQualityBands',
    beforeDraw(chartInstance) {
      if (!coloredBackground) return;
      const scale = chartInstance.scales.r as RadialLinearScale | undefined;
      const axes = chartInstance.data.labels?.length ?? 0;
      if (!scale || axes < 3) return;
      const { ctx } = chartInstance;
      ctx.save();
      ctx.globalAlpha = 0.18;
      INDICATOR_QUALITY_BANDS.forEach((band, index) => {
        ctx.beginPath();
        for (let axis = 0; axis < axes; axis++) {
          const point = scale.getPointPositionForValue(axis, (index + 1) * 20);
          if (axis === 0) ctx.moveTo(point.x, point.y);
          else ctx.lineTo(point.x, point.y);
        }
        ctx.closePath();
        if (index > 0) {
          for (let axis = 0; axis < axes; axis++) {
            const point = scale.getPointPositionForValue(axis, index * 20);
            if (axis === 0) ctx.moveTo(point.x, point.y);
            else ctx.lineTo(point.x, point.y);
          }
          ctx.closePath();
        }
        ctx.fillStyle = band.color;
        ctx.fill('evenodd');
      });
      ctx.restore();
    },
  });
