import { render, screen } from "@testing-library/react";
import TechnologyBadges from "@/components/technology-badges";

const names = ["React", "TypeScript", "Next.js", "Node.js", "Docker", "Python", "MQTT"];
const items = () => screen.getAllByRole("listitem").map((item) => item.textContent);

describe("TechnologyBadges", () => {
  it.each([0, 3, 5, 6])("shows all of %i technologies", (count) => {
    render(<TechnologyBadges technologies={names.slice(0, count)} />);
    expect(screen.queryAllByRole("listitem")).toHaveLength(count);
    expect(screen.queryByText(/more/)).not.toBeInTheDocument();
  });

  it("counts the rest and names it for screen readers", () => {
    render(<TechnologyBadges technologies={names} />);
    expect(items()).toEqual([...names.slice(0, 5), "+2 more: Python, MQTT"]);
    expect(screen.getByText(": Python, MQTT")).toHaveClass("sr-only");
  });
});
