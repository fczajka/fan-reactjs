import { useState } from 'react';
import { useLocation, useParams } from 'react-router';
import DetailsTable from './Details/DetailsTable';
import GramsControls from './Details/GramsControls';
import Buttons from './Details/Buttons';
import useFood from './useFood';
import { Loader, NotFound, Transition } from '@ui';
import { nutrientAmounts } from '@nutrients';
import type { FoodResponse } from '@interfaces';

const MAX_GRAMS = 5000;

function parseFoodId(value: string | undefined) {
  return value && /^\d{1,10}$/.test(value) ? Number(value) : null;
}

function Details() {
  const params = useParams();
  const location = useLocation();
  const [grams, setGramsValue] = useState<number>(100);
  const id = parseFoodId(params.fdcId);
  const result = useFood(id, location.state as FoodResponse | null);

  function setGrams(value: number) {
    if (value < 0 || value > MAX_GRAMS) return;
    setGramsValue(value);
  }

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
        {food.description}
      </h2>
      <DetailsTable grams={grams} amounts={amounts} />
      <GramsControls inputValue={grams} setGrams={setGrams} />
      <Buttons food={food} grams={grams} amounts={amounts} />
    </Transition>
  );
}

export default Details;
