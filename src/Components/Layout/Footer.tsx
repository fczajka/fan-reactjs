function Footer() {
  return (
    <footer className='w-full mt-auto px-4 pt-8 pb-20 text-center text-xs text-slate-700 sm:text-sm lg:pb-6'>
      Data:{' '}
      <a
        className='underline'
        href='https://fdc.nal.usda.gov/'
        target='_blank'
        rel='noopener noreferrer'
      >
        U.S. Department of Agriculture, Agricultural Research Service. FoodData
        Central
      </a>
      , 2019.
    </footer>
  );
}

export default Footer;
