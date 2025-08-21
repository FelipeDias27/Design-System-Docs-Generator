import React from 'react';
import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { CopyIcon } from './UI';

interface DocumentationDisplayProps {
  documentation: string;
}

const DocumentationDisplay: React.FC<DocumentationDisplayProps> = ({ documentation }) => {
  
  const [copied, setCopied] = React.useState(false);

  const handleCopy = () => {
    navigator.clipboard.writeText(documentation).then(() => {
        setCopied(true);
        setTimeout(() => setCopied(false), 2000);
    }, (err) => {
        console.error('Could not copy text: ', err);
        alert('Failed to copy documentation.');
    });
  };

  return (
    <div className="mt-8 w-full bg-white border border-gray-200 rounded-[32px] relative">
      <div className="absolute top-4 right-4">
        <button
            onClick={handleCopy}
            className="p-2 bg-gray-100 rounded-xl hover:bg-gray-200 text-gray-500 hover:text-gray-700 transition-colors"
            aria-label="Copy documentation to clipboard"
            title="Copy to Clipboard"
        >
            {copied ? (
              <span className="text-sm text-green-600 font-medium">Copied!</span>
            ) : (
              <CopyIcon className="w-5 h-5"/>
            )}
        </button>
      </div>
      <article className="prose max-w-none p-10 
        prose-headings:text-gray-800 prose-headings:font-semibold prose-h1:text-2xl prose-h2:text-xl prose-h3:text-lg
        prose-a:text-blue-600 prose-a:no-underline hover:prose-a:underline
        prose-strong:text-gray-900
        prose-code:text-purple-700 prose-code:before:content-[''] prose-code:after:content-[''] prose-code:bg-gray-100 prose-code:rounded-lg prose-code:px-1.5 prose-code:py-1 prose-code:font-mono
        prose-blockquote:border-l-blue-500 prose-blockquote:text-gray-600
        prose-table:border-gray-200 prose-thead:border-b-2 prose-thead:border-b-gray-300 prose-tr:border-b-gray-200
        prose-th:p-3 prose-th:bg-gray-50
        prose-td:p-3">
        <ReactMarkdown remarkPlugins={[remarkGfm]}>
          {documentation}
        </ReactMarkdown>
      </article>
    </div>
  );
};

export default DocumentationDisplay;
