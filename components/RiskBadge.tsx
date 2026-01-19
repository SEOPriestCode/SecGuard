import React from 'react';
import { getRiskLevel, getRiskColor } from '../services/riskEngine';
import { RiskLevel } from '../types';

interface RiskBadgeProps {
  score: number;
}

export const RiskBadge: React.FC<RiskBadgeProps> = ({ score }) => {
  const level = getRiskLevel(score);
  const colorClass = getRiskColor(level);

  return (
    <div className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium border ${colorClass}`}>
      <span className="mr-1.5 h-2 w-2 rounded-full bg-current opacity-75"></span>
      {level} ({score})
    </div>
  );
};