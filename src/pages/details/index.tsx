import { useState } from 'react';
import { useLocation, useParams } from 'react-router';
import DetailsTable from './Details/DetailsTable';
import AmountControls from './Details/AmountControls';
import Buttons from './Details/Buttons';
import useFood from './useFood';
import { EnergySplit, Loader, NotFound, Transition } from '@ui';
import { displayFoodName } from '@helpers';
import { nutrientAmounts } from '@nutrients';
import type { FoodResponse } from '@interfaces';

function parseFoodId(value: string | undefined) {
  return value && /^\d{1,10}$/.test(value) ? Number(value) : null;
}

function Details() {
  const params = useParams();
  const location = useLocation();
  const [grams, setGrams] = useState<number>(100);
  const id = parseFoodId(params.fdcId);
  const result = useFood(id, location.state as FoodResponse | null);

  if (result.status === 'loading') return <Loader />;
  if (result.status === 'not-found') {
    return (
      <NotFound
        title='Food not found'
        message='FoodData Central has no food with this id.'
      />
    );
  }
  if (result.status === 'error') {
    return (
      <NotFound title='Could not load this food' message={result.message} />
    );
  }

  const { food } = result;
  const amounts = nutrientAmounts(food, grams);

  return (
    <Transition>
      <h2 className='text-center font-secondary text-lg pb-4 sm:text-xl lg:text-2xl'>
        {displayFoodName(food.description)}
      </h2>
      <DetailsTable grams={grams} amounts={amounts} />
      <EnergySplit amounts={amounts} />
      <AmountControls
        grams={grams}
        setGrams={setGrams}
        portions={food.portions ?? []}
      />
      <Buttons food={food} grams={grams} />
    </Transition>
  );
}

export default Details;
