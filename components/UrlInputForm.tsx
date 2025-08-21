import React from 'react';

interface UrlInputFormProps {
  url: string;
  setUrl: (url: string) => void;
  onSubmit: (e: React.FormEvent<HTMLFormElement>) => void;
  isLoading: boolean;
}

const UrlInputForm: React.FC<UrlInputFormProps> = ({ url, setUrl, onSubmit, isLoading }) => {
  return (
    <form onSubmit={onSubmit} className="flex flex-col sm:flex-row gap-3 w-full">
      <input
        type="url"
        value={url}
        onChange={(e) => setUrl(e.target.value)}
        placeholder="https://example.com"
        required
        className="flex-grow bg-gray-800 text-gray-200 border border-gray-600 rounded-full px-6 py-3 focus:ring-2 focus:ring-indigo-500 focus:outline-none transition-shadow"
      />
      <button
        type="submit"
        disabled={isLoading}
<<<<<<< HEAD
        className="bg-indigo-600 text-white font-bold px-6 py-3 rounded-full hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
=======
        className="bg-indigo-600 text-white font-semibold px-6 py-3 rounded-full hover:bg-indigo-500 disabled:bg-indigo-800 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
>>>>>>> dfd92d221eb397239c101944b57b5fb6ad05aab4
      >
        {isLoading ? 'Analyzing...' : 'Analyze URL'}
      </button>
    </form>
  );
};

export default UrlInputForm;
