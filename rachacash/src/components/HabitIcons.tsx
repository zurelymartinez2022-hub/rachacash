import {
  Bike,
  CigaretteOff,
  Coffee,
  Compass,
  Dices,
  Footprints,
  Pizza,
  Plane,
  ShoppingBag,
  Smartphone,
  Target,
  Ticket,
  Utensils,
  WineOff,
} from 'lucide-react';
import type { ChileanGoal, HabitPresetKey } from '../types';

export function HabitIcon({
  presetKey,
  className = 'w-4 h-4',
}: {
  presetKey: HabitPresetKey;
  className?: string;
}) {
  switch (presetKey) {
    case 'delivery':
      return <Bike className={className} />;
    case 'cigarros':
      return <CigaretteOff className={className} />;
    case 'alcohol':
      return <WineOff className={className} />;
    case 'cafe':
      return <Coffee className={className} />;
    case 'compras':
      return <ShoppingBag className={className} />;
    case 'apuestas':
      return <Dices className={className} />;
    default:
      return <Target className={className} />;
  }
}

export function GoalIcon({
  iconKey,
  className = 'w-4 h-4',
}: {
  iconKey: ChileanGoal['iconKey'];
  className?: string;
}) {
  switch (iconKey) {
    case 'utensils':
      return <Utensils className={className} />;
    case 'pizza':
      return <Pizza className={className} />;
    case 'ticket':
      return <Ticket className={className} />;
    case 'footprints':
      return <Footprints className={className} />;
    case 'compass':
      return <Compass className={className} />;
    case 'plane':
      return <Plane className={className} />;
    case 'smartphone':
      return <Smartphone className={className} />;
  }
}
