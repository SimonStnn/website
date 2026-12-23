/**
 * Loose props type for lightweight component mocks in tests
 * (next/link, next/image, shadcn/ui stand-ins), which forward arbitrary props.
 */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
export type MockProps = Record<string, any>;
