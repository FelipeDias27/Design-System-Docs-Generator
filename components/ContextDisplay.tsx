import React from 'react';

interface ContextDisplayProps {
  context: string;
}

const ContextDisplay: React.FC<ContextDisplayProps> = ({ context }) => {
  return (
    <div className="mt-8 w-full bg-gray-800/50 border border-gray-700 rounded-[32px] p-6 shadow-lg">
      <h2 className="text-xl font-bold text-indigo-300 mb-4">URL Context Summary</h2>
      <p className="text-gray-300 whitespace-pre-wrap leading-relaxed">
        {context}
      </p>
    </div>
  );
};

export default ContextDisplay;
