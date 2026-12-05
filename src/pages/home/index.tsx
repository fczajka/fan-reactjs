import { useState, useEffect } from 'react';
import useFoodList from './hooks/useFoodList';
import { handleSetFoods, readLastSearch } from '@helpers';
import Results from './Home/Results';
import Form from './Home/Form';
import { Transition } from '@ui';
import type { FoodResponse } from '@interfaces';

interface SearchError {
  query: string;
  message: string;
}

interface Search {
  query: string;
  foods: FoodResponse[];
}

function Home() {
  const [lastSearch] = useState(readLastSearch);
  const [inputValue, setInputValue] = useState(lastSearch.query);
  const [foods, setFoods] = useState<FoodResponse[]>(lastSearch.foods);
  const [searchError, setSearchError] = useState<SearchError | null>(null);
  const [completedSearch, setCompletedSearch] = useState<Search | null>(null);
  const [isClicked, setIsClicked] = useState<boolean>(false);
  const [APIData] = useFoodList(inputValue);

  // Once a submitted search has its data, show it. Adjusting state during
  // render (instead of in an effect) avoids an extra render pass.
  if (isClicked && !APIData.isLoading) {
    setIsClicked(false);
    setCompletedSearch({ query: inputValue, foods: APIData.food });
    if (APIData.status === 'error') {
      setSearchError({ query: inputValue, message: APIData.errorMessage });
      setFoods([]);
    } else {
      setSearchError(null);
      setFoods(APIData.food);
    }
  }

  useEffect(() => {
    if (completedSearch) {
      handleSetFoods(completedSearch.query, completedSearch.foods);
    }
  }, [completedSearch]);

  return (
    <Transition>
      <Form
        inputValue={inputValue}
        setInputValue={setInputValue}
        setIsClicked={setIsClicked}
        setFoods={setFoods}
      />
      {searchError?.query === inputValue && (
        <p
          role='alert'
          className='mt-4 px-4 py-2 rounded-primary bg-red-100 text-red-800 text-sm sm:text-base'
        >
          {searchError.message}
        </p>
      )}
      <Results
        foods={foods}
        isLoading={APIData.isLoading}
        isClicked={isClicked}
      />
    </Transition>
  );
}

export default Home;
