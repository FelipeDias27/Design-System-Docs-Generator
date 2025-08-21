import React from 'react';
import { type GroundingChunk } from '../types';
import { LinkIcon } from './UI';

interface SourceListProps {
  sources: GroundingChunk[];
}

const SourceList: React.FC<SourceListProps> = ({ sources }) => {
  if (sources.length === 0) return null;

  return (
    <div className="mt-6 w-full">
      <h3 className="text-lg font-semibold text-gray-400 mb-3">Sources</h3>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
        {sources.map((source, index) => (
          <a
            key={index}
            href={source.web.uri}
            target="_blank"
            rel="noopener noreferrer"
            className="bg-gray-800 border border-gray-700 rounded-2xl p-3 flex items-center gap-3 hover:bg-gray-700/80 transition-colors"
          >
            <LinkIcon className="h-5 w-5 text-gray-500 flex-shrink-0" />
            <span className="text-indigo-400 text-sm truncate" title={source.web.title}>
              {source.web.title || source.web.uri}
            </span>
          </a>
        ))}
      </div>
    </div>
  );
};

export default SourceList;
