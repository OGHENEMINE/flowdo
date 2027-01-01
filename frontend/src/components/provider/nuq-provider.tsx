import { NuqsAdapter } from 'nuqs/adapters/react-router/v7';

const NuqProvider = ({ children }: { children: React.ReactNode }) => {
  return <NuqsAdapter>{children}</NuqsAdapter>;
};

export default NuqProvider;
