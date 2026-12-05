import { Link } from 'react-router';

interface NotFoundProps {
  title?: string;
  message?: string;
}

function NotFound({
  title = 'Page not found',
  message = 'There is nothing at this address.',
}: NotFoundProps) {
  return (
    <div className='text-center mt-8'>
      <h2 className='font-secondary text-lg sm:text-xl lg:text-2xl'>{title}</h2>
      <p className='my-4'>{message}</p>
      <Link
        to='/'
        className='inline-block p-primary rounded-full bg-sky-light hover:bg-sky-bright focus:bg-sky-bright'
      >
        Search for food
      </Link>
    </div>
  );
}

export default NotFound;
