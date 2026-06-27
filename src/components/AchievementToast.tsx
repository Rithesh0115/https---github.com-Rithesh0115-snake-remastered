/**
 * AchievementToast — slide-in notification when an achievement is unlocked.
 */

import React from 'react';
import { Achievement } from '../game/types';

interface AchievementToastProps {
  achievement: Achievement | null;
  onDismiss: () => void;
}

export const AchievementToast: React.FC<AchievementToastProps> = ({
  achievement,
  onDismiss,
}) => {
  if (!achievement) return null;

  return (
    <div
      className="achievement-toast"
      role="alert"
      aria-live="polite"
      onClick={onDismiss}
    >
      <div className="achievement-toast-icon">{achievement.icon}</div>
      <div className="achievement-toast-content">
        <div className="achievement-toast-title">Achievement Unlocked!</div>
        <div className="achievement-toast-name">{achievement.name}</div>
        <div className="achievement-toast-desc">{achievement.description}</div>
      </div>
    </div>
  );
};
