import { fireEvent, render, screen } from "@testing-library/react";
import { ExperienceTabs } from "@/components/experience-tabs";

const item = { year: "2023", description: "Description" };
const props = {
  work: [{ ...item, title: "Developer", company: "Example Corp" }],
  education: [{ ...item, title: "Computer Science", company: "Example University" }],
};

describe("ExperienceTabs", () => {
  it("shows work first and names the tab list", () => {
    render(<ExperienceTabs {...props} />);
    expect(screen.getByRole("tablist", { name: "Experience" })).toBeInTheDocument();
    expect(screen.getByRole("tab", { name: "Work" })).toHaveAttribute("aria-selected", "true");
    expect(screen.getByText("Developer")).toBeVisible();
  });

  it("keeps the closed tab in the HTML, out of the tab order and hidden", () => {
    render(<ExperienceTabs {...props} />);
    const panel = screen.getByText("Computer Science").closest("[role=tabpanel]");
    expect(panel).toHaveAttribute("hidden", "until-found");
    expect(panel).toHaveAttribute("tabindex", "-1");
    expect(panel).toHaveAttribute("aria-hidden", "true");
    expect(screen.getAllByRole("tabpanel")).toHaveLength(1);
  });

  it("switches tabs", () => {
    render(<ExperienceTabs {...props} />);
    fireEvent.mouseDown(screen.getByRole("tab", { name: "Education" }), { button: 0 });
    expect(screen.getByRole("tabpanel")).toHaveTextContent("Computer Science");
    expect(screen.getByText("Developer").closest("[role=tabpanel]")).toHaveAttribute("hidden");
  });

  it("opens the closed tab when find in page matches its text", () => {
    render(<ExperienceTabs {...props} />);
    const panel = screen.getByText("Computer Science").closest("[role=tabpanel]")!;
    fireEvent(panel, new Event("beforematch"));
    expect(screen.getByRole("tab", { name: "Education" })).toHaveAttribute("aria-selected", "true");
    expect(panel).not.toHaveAttribute("hidden");
  });
});
