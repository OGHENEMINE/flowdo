import { LottieLazyImage } from '@/utils/lazy-load-dotlottie';
import { ArrowLeftCircle } from 'lucide-react';
import { useNavigate } from 'react-router';

const NotFound = () => {
  const navigate = useNavigate();

  return (
    <div className="px-6text-slate-50 flex min-h-dvh items-center justify-center bg-gradient-to-b from-slate-950 via-slate-900 to-slate-950">
      <div className="w-full max-w-3xl space-y-10 text-center">
        <div className="relative mx-auto flex h-72 w-full items-center justify-center gap-40">
          <span className="pointer-events-none text-[24rem] font-black tracking-tight text-slate-300 select-none">
            4
          </span>
          <div className="absolute inset-0 flex items-center justify-center">
            <LottieLazyImage
              src="https://lottie.host/8dc16a99-064a-4de6-afbd-7c1a9c61f1ff/0ykClcSuYe.lottie"
              containerClassName="aspect-[2/1] h-full"
              skeletonClassName="m-auto h-32 w-32 rounded-full bg-slate-100/5"
            />
          </div>
          <span className="pointer-events-none text-[24rem] font-black tracking-tight text-slate-300 select-none">
            4
          </span>

          <div className="absolute top-full -right-6 flex justify-end">
            <button
              onClick={() => navigate(-1)}
              className="inline-flex items-center gap-2 rounded-full border border-white/20 bg-white/10 py-1 pr-3 pl-1 text-sm text-slate-50 shadow-lg shadow-black/25 backdrop-blur-md transition-colors hover:border-white/40 hover:bg-white/15 focus-visible:ring-2 focus-visible:ring-white/60 focus-visible:ring-offset-2 focus-visible:ring-offset-slate-900 focus-visible:outline-none"
            >
              <span className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-slate-900/80 text-slate-50">
                <ArrowLeftCircle className="h-4 w-4" />
              </span>
              <span>Return to previous page</span>
            </button>
          </div>
        </div>
        {/* <div className="w-full h-80 ">
            <DotLottieReact
              src="/planet-animation.lottie"
              autoplay
              loop
              className=""
            />
          </div> */}

        <div className="mt-14 space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight text-slate-50">
            Oops! Page not found
          </h1>
          <p className="text-sm text-slate-200/80">
            The page you are looking for does not exist.
          </p>
        </div>
      </div>
    </div>
  );
};

export default NotFound;
