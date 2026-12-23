import "@testing-library/jest-dom";

// Mock Next.js Image globally
jest.mock("next/image", () => ({
  __esModule: true,
  default: () => "mocked image",
}));

// Fail on any console.error/console.warn. No global allowlist: a test that expects one must
// spy on it explicitly, e.g. `jest.spyOn(console, "error").mockImplementationOnce(() => {})`.
// Use mockImplementationOnce (not mockImplementation + mockRestore): jest.spyOn returns this
// same guard spy, so restoring it would remove the guard for the rest of the file.
beforeAll(() => {
  for (const method of ["error", "warn"]) {
    jest.spyOn(console, method).mockImplementation((...args) => {
      throw new Error(`Unexpected console.${method}: ${args.join(" ")}`);
    });
  }
});

afterAll(() => {
  jest.restoreAllMocks();
});
