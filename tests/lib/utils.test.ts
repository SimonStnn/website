import { cn, getPrimaryImage, isFeaturedProject, isVideoFile } from "@/lib/utils";

describe("cn", () => {
  it("merges class names correctly", () => {
    expect(cn("class1", "class2")).toBe("class1 class2");
  });

  it("handles conflicting Tailwind classes", () => {
    expect(cn("text-red-500", "text-blue-500")).toBe("text-blue-500");
  });

  it("handles empty inputs", () => {
    expect(cn()).toBe("");
  });

  it("handles undefined and null", () => {
    expect(cn("class1", undefined, null, "class2")).toBe("class1 class2");
  });
});

describe("isVideoFile", () => {
  it("returns true for .mp4", () => {
    expect(isVideoFile("video.mp4")).toBe(true);
  });

  it("returns true for .webm", () => {
    expect(isVideoFile("video.webm")).toBe(true);
  });

  it("returns true for .mov", () => {
    expect(isVideoFile("video.mov")).toBe(true);
  });

  it("returns false for non-video files", () => {
    expect(isVideoFile("image.jpg")).toBe(false);
    expect(isVideoFile("document.pdf")).toBe(false);
  });

  it("is case insensitive", () => {
    expect(isVideoFile("video.MP4")).toBe(true);
  });
});

describe("isFeaturedProject", () => {
  it.each([1, 3, 6])("returns true for order %i", (order) => {
    expect(isFeaturedProject({ order })).toBe(true);
  });

  it.each([0, 7, -1])("returns false for order %i", (order) => {
    expect(isFeaturedProject({ order })).toBe(false);
  });

  it("returns false without an order", () => {
    expect(isFeaturedProject({})).toBe(false);
    expect(isFeaturedProject({ order: undefined })).toBe(false);
  });
});

describe("getPrimaryImage", () => {
  it("returns the first non-video item", () => {
    const images = [
      { src: "/a.mp4", alt: "Video" },
      { src: "/b.jpg", alt: "First image" },
      { src: "/c.png", alt: "Second image" },
    ];
    expect(getPrimaryImage(images)).toBe(images[1]);
  });

  it("returns the first item when it is an image", () => {
    const images = [
      { src: "/a.jpg", alt: "A" },
      { src: "/b.webm", alt: "B" },
    ];
    expect(getPrimaryImage(images)).toBe(images[0]);
  });

  it("returns undefined when there are only videos", () => {
    expect(getPrimaryImage([{ src: "/a.MP4" }, { src: "/b.mov" }])).toBeUndefined();
  });

  it("returns undefined for an empty or missing list", () => {
    expect(getPrimaryImage([])).toBeUndefined();
    expect(getPrimaryImage(undefined)).toBeUndefined();
  });
});
