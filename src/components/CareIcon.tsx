import {Droplets, SprayCan, Sprout} from 'lucide-react';
import React from 'react';
import type {CareType} from '../types/plant';

interface CareIconProps {
  type: CareType;
  className?: string;
}

export const CareIcon: React.FC<CareIconProps> = ({type, className = 'h-4 w-4'}) => {
  if (type === 'water') {
    return <Droplets className={className} strokeWidth={1.9} />;
  }
  if (type === 'fertilize') {
    return <Sprout className={className} strokeWidth={1.9} />;
  }
  return <SprayCan className={className} strokeWidth={1.9} />;
};
