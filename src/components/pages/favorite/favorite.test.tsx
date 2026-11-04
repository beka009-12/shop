import { render, screen } from "@testing-library/react";
import { describe, expect, it, vi } from "vitest";
import Favorite from "./Favorite";

vi.mock("next/navigation", async () => (await import("@/test-utils/next-mocks")).nextNavigationMock());
vi.mock("next/image", async () => (await import("@/test-utils/next-mocks")).nextImageMock());
vi.mock("@/hooks/useCartActions", () => ({
  useCartAddAction: () => ({ addToCart: vi.fn() }),
  useFavoriteFun: () => ({ addToFavorite: vi.fn() }),
  useDelFavorite: () => ({ handleRemove: vi.fn() }),
}));
vi.mock("@/api/generated/endpoints/cart/cart", () => ({ useGetCart: () => ({ data: undefined }) }));
vi.mock("@/api/generated/endpoints/favorite/favorite", () => ({
  useGetFavoriteFavorites: () => ({
    data: {
      favorites: [
        {
          product: {
            id: 1,
            title: "Куртка",
            price: 1000,
            isActive: true,
            productImages: [{ url: "https://cdn.test/a.png" }],
          },
        },
      ],
    },
    isLoading: false,
    isError: false,
  }),
}));

describe("Favorite", () => {
  it("shows the product's photo from productImages", () => {
    render(<Favorite />);

    expect(screen.getByRole("img", { name: "Куртка" })).toHaveAttribute(
      "src",
      expect.stringContaining("https://cdn.test/a.png"),
    );
  });
});
