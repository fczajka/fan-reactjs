import type { ResultProps } from './interface';
import { Button } from '@ui';
import { ButtonTypes } from '@enums';
import { MdOutlineChevronRight } from 'react-icons/md';
import ExpandableDetails from './ExpandableDetails';

function Result({ food, delay, expandedId, setExpandedId }: ResultProps) {
  const isExpanded = expandedId === food.fdcId;
  const panelId = `food-${food.fdcId}-details`;

  return (
    <li
      className={`w-full my-0.5 animate-fade-in ${delay} rounded-md bg-sky-light first:rounded-t-primary last:rounded-b-primary`}
    >
      <div className='p-2 rounded-[inherit] overflow-hidden lg:p-4'>
        <div className='flex justify-between items-center'>
          <h2 className='text-sm sm:text-base lg:text-lg'>
            {food.description}
          </h2>
          <Button
            myStyle=''
            aria={`${isExpanded ? 'Hide' : 'Show'} ${food.description} nutrients`}
            aria-expanded={isExpanded}
            aria-controls={panelId}
            callback={() => setExpandedId(isExpanded ? null : food.fdcId)}
            type={ButtonTypes.button}
          >
            <MdOutlineChevronRight
              aria-hidden='true'
              className={`${isExpanded ? 'transform rotate-90' : ''} transition-all bg-sky-bright text-slate-900 text-2xl rounded-full motion-reduce:transition-none`}
            />
          </Button>
        </div>
        <ExpandableDetails id={panelId} food={food} isExpanded={isExpanded} />
      </div>
    </li>
  );
}

export default Result;
