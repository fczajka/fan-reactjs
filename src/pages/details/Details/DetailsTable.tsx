import { amountText, nameText, unitText } from './constants';
import type { TableProps } from './interface';
import { formatAmount, NUTRIENTS } from '@nutrients';

function DetailsTable({ grams, amounts }: TableProps) {
  return (
    <table className='w-full'>
      <thead className='text-base bg-sky-light sm:text-lg lg:text-xl'>
        <tr>
          <th scope='col' className='text-left pl-4 py-2 rounded-tl-primary'>
            {nameText}
          </th>
          <th scope='col' className='text-right px-4 py-2 sm:py-2'>
            {amountText(grams)}
          </th>
          <th scope='col' className='text-right pr-4 py-2 rounded-tr-primary'>
            {unitText}
          </th>
        </tr>
      </thead>
      <tbody className='text-sm sm:text-base lg:text-lg'>
        {NUTRIENTS.map(({ key, label, unit }) => (
          <tr
            key={key}
            className='even:bg-sky-light [&:last-child>*:first-child]:rounded-bl-primary [&:last-child>*:last-child]:rounded-br-primary'
          >
            <th scope='row' className='text-left font-normal pl-4 py-2'>
              {label}
            </th>
            <td className='text-right px-4 py-2'>
              {formatAmount(key, amounts[key])}
            </td>
            <td className='text-right pr-4 py-2'>{unit}</td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}

export default DetailsTable;
