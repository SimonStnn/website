import { fireEvent, render, screen } from "@testing-library/react";
import ErrorPage from "@/app/error";

describe("error page", () => {
  it("announces the problem and offers ways out", () => {
    const error = new Error("boom");
    const log = jest.spyOn(console, "error").mockImplementationOnce(() => {});
    const retry = jest.fn();
    render(<ErrorPage error={error} retry={retry} />);

    expect(log).toHaveBeenCalledWith(error);
    expect(screen.getByRole("alert")).toHaveTextContent("Something went wrong");
    fireEvent.click(screen.getByRole("button", { name: "Try Again" }));
    expect(retry).toHaveBeenCalledTimes(1);
    expect(screen.getByRole("link", { name: "View Projects" })).toHaveAttribute(
      "href",
      "/projects"
    );
    expect(screen.getByRole("link", { name: "Return to Home" })).toHaveAttribute("href", "/");
  });
});
