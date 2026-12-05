const EXAMPLES = ['banana', 'oats', 'chicken breast', 'yogurt', 'lentils'];

interface EmptyStateProps {
  recentSearches: string[];
  onSearch: (query: string) => void;
}

function Suggestions({
  title,
  queries,
  onSearch,
}: {
  title: string;
  queries: string[];
  onSearch: (query: string) => void;
}) {
  return (
    <section className='mt-4'>
      <h2 className='text-sm font-bold mb-2 sm:text-base'>{title}</h2>
      <ul className='flex flex-wrap gap-2'>
        {queries.map((query) => (
          <li key={query}>
            <button
              type='button'
              onClick={() => onSearch(query)}
              className='px-3 py-1 rounded-full bg-sky-light text-sm cursor-pointer hover:bg-sky-bright focus:bg-sky-bright'
            >
              {query}
            </button>
          </li>
        ))}
      </ul>
    </section>
  );
}

/** Shown before the first search: what the app does and where to start. */
function EmptyState({ recentSearches, onSearch }: EmptyStateProps) {
  return (
    <div className='mt-6 mb-20 lg:mb-0'>
      <p className='text-sm sm:text-base'>
        Look up the calories, carbohydrates, sugars, protein, fat and fiber in
        everyday foods and dishes, and add them up in the calculator.
      </p>
      {recentSearches.length > 0 && (
        <Suggestions
          title='Recent searches'
          queries={recentSearches}
          onSearch={onSearch}
        />
      )}
      <Suggestions title='Try' queries={EXAMPLES} onSearch={onSearch} />
    </div>
  );
}

export default EmptyState;
