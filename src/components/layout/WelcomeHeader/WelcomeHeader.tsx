import React from 'react';
import { CrewMember } from '../../../types/crew';
import { formatDate } from '../../../utils';

interface WelcomeHeaderProps {
  crewMember: CrewMember;
  currentTime: Date;
}

const WelcomeHeader: React.FC<WelcomeHeaderProps> = ({ crewMember, currentTime }) => {
  return (
    <div className="mb-8">
      <div className="bg-white rounded-2xl shadow-lg border border-gray-200 p-6">
        <div className="flex flex-col md:flex-row items-center md:items-start gap-6">
          <div className="relative">
            <img
              src={crewMember.photo}
              alt={crewMember.name}
              className="w-20 h-20 rounded-full border-4 border-gray-100 shadow-lg object-cover"
            />
            <div className="absolute -bottom-1 -right-1 w-6 h-6 bg-green-400 rounded-full border-3 border-white flex items-center justify-center shadow-lg">
              <div className="w-2 h-2 bg-white rounded-full"></div>
            </div>
          </div>
          <div className="text-center md:text-left flex-1">
            <h1 className="text-2xl md:text-3xl font-bold mb-2 text-gray-900">
              Good {currentTime.getHours() < 12 ? 'Morning' : currentTime.getHours() < 17 ? 'Afternoon' : 'Evening'}, {crewMember.name.split(' ')[0]}!
            </h1>
            <p className="text-gray-600 text-base mb-2">{crewMember.position} • {crewMember.base}</p>
            <p className="text-gray-500 text-sm">{formatDate(currentTime)}</p>
          </div>
        </div>
      </div>
    </div>
  );
};

export default WelcomeHeader;
