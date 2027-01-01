import { Button } from '@/components/ui/button';
import { LottieLazyImage } from '@/utils/lazy-load-dotlottie';
import {
  ArrowLeft,
  Copy,
  Home,
  RotateCcw,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import { useMemo, useState } from 'react';
import { Link, useRouteError } from 'react-router';

const ErrorBoundary = () => {
  const error = useRouteError();
  const [copied, setCopied] = useState(false);
  const [detailsExpanded, setDetailsExpanded] = useState(false);

  const detailsText = useMemo(() => {
    const url = typeof window !== 'undefined' ? window.location.href : '';
    const time = new Date().toISOString();

    if (error instanceof Response) {
      return [
        `Timestamp: ${time}`,
        `URL: ${url}`,
        `Type: Response`,
        `Status: ${error.status}`,
        `StatusText: ${error.statusText || ''}`,
        `ResponseURL: ${error.url || ''}`,
      ]
        .filter(Boolean)
        .join('\n');
    }

    if (error instanceof Error) {
      return [
        `Timestamp: ${time}`,
        `URL: ${url}`,
        `Type: Error`,
        `Name: ${error.name}`,
        `Message: ${error.message}`,
        error.stack ? `\nStack:\n${error.stack}` : '',
      ]
        .filter(Boolean)
        .join('\n');
    }

    if (typeof error === 'string') {
      return [`Timestamp: ${time}`, `URL: ${url}`, `Type: String`, error]
        .filter(Boolean)
        .join('\n');
    }

    try {
      return [
        `Timestamp: ${time}`,
        `URL: ${url}`,
        `Type: Unknown`,
        JSON.stringify(error, null, 2),
      ]
        .filter(Boolean)
        .join('\n');
    } catch {
      return [
        `Timestamp: ${time}`,
        `URL: ${url}`,
        `Type: Unknown`,
        String(error),
      ]
        .filter(Boolean)
        .join('\n');
    }
  }, [error]);

  const headline = useMemo(() => {
    if (error instanceof Response) {
      return {
        title: `${error.status} ${error.statusText || 'Error'}`.trim(),
        subtitle:
          error.status >= 500
            ? 'The server responded with an error. Please try again.'
            : "We couldn't complete that request. Please try again.",
      };
    }

    if (error instanceof Error) {
      return {
        title: 'Something went wrong',
        subtitle:
          error.message || 'An unexpected error occurred. Please try again.',
      };
    }

    return {
      title: 'Something went wrong',
      subtitle: 'An unexpected error occurred. Please try again.',
    };
  }, [error]);

  const copyDetails = async () => {
    try {
      await navigator.clipboard.writeText(detailsText);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    } catch {
      const textarea = document.createElement('textarea');
      textarea.value = detailsText;
      textarea.style.position = 'fixed';
      textarea.style.left = '-9999px';
      document.body.appendChild(textarea);
      textarea.focus();
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
      setCopied(true);
      window.setTimeout(() => setCopied(false), 1500);
    }
  };

  return (
    <div className="bg-background flex min-h-screen w-full items-center justify-center max-sm:px-4">
      <div className="animate-in fade-in slide-in-from-bottom-3 w-full max-w-2xl space-y-4 duration-500">
        {/* Animation */}
        <div className="relative mx-auto">
          <LottieLazyImage
            src="https://lottie.host/7aab407e-b75f-4960-ad28-a852becbc6dd/NUFQXxqW1f.lottie"
            containerClassName="h-[300px] w-[350px]"
            skeletonClassName="m-auto h-48 w-48 rounded-xl"
          />
        </div>

        {/* Error Message */}
        <div className="space-y-1 text-center">
          <h1 className="text-xl font-semibold tracking-tight">
            {headline.title}
          </h1>
          <p className="text-muted-foreground mx-auto max-w-md text-base first-letter:uppercase!">
            {headline.subtitle}
          </p>
        </div>

        {/* Action Buttons */}
        <div className="flex flex-col justify-center gap-3 sm:flex-row">
          <Button
            asChild
            size="default"
            className="cursor-pointer gap-2 text-white"
          >
            <Link to="/">
              <Home className="h-4 w-4" />
              Go to Dashboard
            </Link>
          </Button>
          <Button
            variant="outline"
            size="default"
            onClick={() => window.location.reload()}
            className="cursor-pointer gap-2"
          >
            <RotateCcw className="h-4 w-4" />
            Reload Page
          </Button>
          <Button
            variant="outline"
            size="default"
            onClick={() => window.history.back()}
            className="cursor-pointer gap-2"
          >
            <ArrowLeft className="h-4 w-4" />
            Go Back
          </Button>
        </div>

        {/* Error Details Section */}
        <div className="space-y-3 pt-4">
          <button
            onClick={() => setDetailsExpanded(!detailsExpanded)}
            className="bg-muted/40 hover:bg-muted/60 flex w-full items-center justify-between rounded-lg px-4 py-3 transition-colors"
          >
            <span className="text-sm font-medium">
              {detailsExpanded ? 'Hide' : 'Show'} error details
            </span>
            {detailsExpanded ? (
              <ChevronUp className="text-muted-foreground h-4 w-4" />
            ) : (
              <ChevronDown className="text-muted-foreground h-4 w-4" />
            )}
          </button>

          {detailsExpanded && (
            <div className="animate-in slide-in-from-top-2 space-y-3 duration-200">
              <div className="flex items-center justify-between px-1">
                <p className="text-muted-foreground text-xs">
                  Copy this when reporting the issue
                </p>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={copyDetails}
                  className="h-8 gap-2 text-xs"
                >
                  <Copy className="h-3 w-3" />
                  {copied ? 'Copied!' : 'Copy'}
                </Button>
              </div>
              <pre className="bg-muted/30 border-border/50 max-h-64 overflow-x-auto overflow-y-auto rounded-lg border p-4 font-mono text-xs">
                {detailsText}
              </pre>
            </div>
          )}
        </div>

        {/* Help Text */}
        <p className="text-muted-foreground text-center text-sm">
          If this keeps happening, try reloading the page or return to the
          dashboard.
        </p>
      </div>
    </div>
  );
};

export default ErrorBoundary;
