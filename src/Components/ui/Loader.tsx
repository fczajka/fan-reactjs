function Loader() {
  return (
    <div role='status' className='w-full mt-16 text-center'>
      <div
        aria-hidden='true'
        className='w-12 h-12 border-4 border-sky-light border-b-transparent rounded-full inline-block animate-rotation motion-reduce:animate-none'
      />
      <span className='sr-only'>Loading…</span>
    </div>
  );
}

export default Loader;
