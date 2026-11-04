import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { describe, expect, it, vi } from "vitest";
import Cards from "./Cards";

vi.mock("next/navigation", async () => (await import("@/test-utils/next-mocks")).nextNavigationMock());
vi.mock("next/image", async () => (await import("@/test-utils/next-mocks")).nextImageMock());
const addToCart = vi.hoisted(() => vi.fn());
const push = vi.hoisted(() => vi.fn());
vi.mock("@/hooks/useCartActions", () => ({
  useCartAddAction: () => ({ addToCart }),
  useFavoriteFun: () => ({ addToFavorite: vi.fn() }),
  useDelFavorite: () => ({ handleRemove: vi.fn() }),
}));
vi.mock("@/api/generated/endpoints/cart/cart", () => ({ useGetCart: () => ({ data: undefined }) }));
vi.mock("@/api/generated/endpoints/favorite/favorite", () => ({
  useGetFavoriteFavorites: () => ({ data: undefined }),
}));

// The API serialises Prisma Decimal as strings ("12000"), even though the generated types say number
const apiPrice = (value: string) => value as unknown as number;

describe("Cards", () => {
  it("adds right away when the product has only one size and color", async () => {
    addToCart.mockClear();
    render(<Cards id={1} title="Куртка" price={1000} variants={[{ id: 9, size: "M", color: "black" }]} />);

    await userEvent.click(screen.getByRole("button", { name: "Добавить в корзину" }));

    expect(addToCart).toHaveBeenCalledWith(9);
  });

  it("sends the buyer to the product page to choose a size and color", async () => {
    addToCart.mockClear();
    render(
      <Cards
        id={1}
        title="Куртка"
        price={1000}
        variants={[
          { id: 9, size: "M", color: "black" },
          { id: 10, size: "L", color: "black" },
        ]}
      />,
    );

    await userEvent.click(screen.getByRole("button", { name: "Добавить в корзину" }));

    expect(addToCart).not.toHaveBeenCalled();
  });

  it("shows the discount badge when the price has more digits than the discounted price", () => {
    render(<Cards id={1} title="Куртка" price={apiPrice("12000")} newPrice={apiPrice("9000")} />);

    expect(screen.getByText("−25%")).toBeInTheDocument();
  });

  it("shows no badge when there is no discount", () => {
    render(<Cards id={1} title="Куртка" price={apiPrice("12000")} newPrice={null} />);

    expect(screen.queryByText(/−\d+%/)).not.toBeInTheDocument();
  });
});
