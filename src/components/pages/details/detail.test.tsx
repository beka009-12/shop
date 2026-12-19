import type { ReactNode } from "react";
import { render, screen } from "@testing-library/react";
import userEvent from "@testing-library/user-event";
import { beforeEach, describe, expect, it, vi } from "vitest";
import Detail from "./Detail";

const addToCart = vi.fn();
const product = vi.hoisted(() => ({
  current: {} as Record<string, unknown>,
}));

vi.mock("next/navigation", async () => (await import("@/test-utils/next-mocks")).nextNavigationMock());
vi.mock("swiper/react", () => ({
  Swiper: ({ children }: { children: ReactNode }) => <div>{children}</div>,
  SwiperSlide: ({ children }: { children: ReactNode }) => <div>{children}</div>,
}));
vi.mock("swiper/modules", () => ({ Pagination: {} }));
vi.mock("@/hooks/useCartActions", () => ({
  useCartAddAction: () => ({ addToCart }),
  useFavoriteFun: () => ({ addToFavorite: vi.fn() }),
  useDelFavorite: () => ({ handleRemove: vi.fn() }),
}));
vi.mock("@/api/generated/endpoints/cart/cart", () => ({ useGetCart: () => ({ data: undefined }) }));
vi.mock("@/api/generated/endpoints/favorite/favorite", () => ({
  useGetFavoriteFavorites: () => ({ data: undefined }),
}));
vi.mock("@/api/generated/endpoints/product/product", () => ({
  useGetCommodityProductUserId: () => ({ data: { product: product.current }, isPending: false }),
}));

beforeEach(() => {
  addToCart.mockClear();
  product.current = {
    id: 1,
    title: "Куртка",
    description: "Тёплая куртка",
    price: "12000",
    newPrice: "9000",
    stockCount: 10,
    sizes: ["M"],
    colors: ["black"],
    variants: [{ id: 21, size: "M", color: "black", stockCount: 10, price: null, finalPrice: "9000" }],
    productImages: [],
  };
});

describe("Detail", () => {
  it("shows the discount for API prices that come as strings", () => {
    render(<Detail />);

    expect(screen.getAllByText("−25%").length).toBeGreaterThan(0);
  });

  it("adds the selected quantity to the cart, not always one item", async () => {
    render(<Detail />);
    const plus = screen.getByRole("button", { name: "+" });

    await userEvent.click(plus);
    await userEvent.click(plus);
    await userEvent.click(screen.getByRole("button", { name: "Добавить в корзину" }));

    expect(addToCart).toHaveBeenCalledWith(21, 3);
  });

  describe("with several sizes and colors", () => {
    beforeEach(() => {
      product.current = {
        ...product.current,
        stockCount: 7,
        sizes: ["M", "L", "XL"],
        colors: ["black", "white"],
        variants: [
          { id: 31, size: "M", color: "black", stockCount: 2, price: null, finalPrice: "9000" },
          { id: 32, size: "L", color: "black", stockCount: 0, price: null, finalPrice: "9000" },
          { id: 33, size: "L", color: "white", stockCount: 5, price: "15000", finalPrice: "15000" },
          { id: 34, size: "XL", color: "white", stockCount: 5, price: "20000", finalPrice: "15000" },
        ],
      };
    });

    const cartButton = () => screen.getByRole("button", { name: "Добавить в корзину" });

    it("asks for a size before adding", async () => {
      render(<Detail />);

      await userEvent.click(cartButton());

      expect(addToCart).not.toHaveBeenCalled();
      expect(screen.getByText("Выберите размер")).toBeInTheDocument();
    });

    it("adds the variant of the chosen size and color", async () => {
      render(<Detail />);

      await userEvent.click(screen.getByRole("button", { name: "M" }));
      await userEvent.click(cartButton());

      expect(addToCart).toHaveBeenCalledWith(31, 1);
    });

    it("disables a size that is sold out in the chosen color", async () => {
      render(<Detail />);

      expect(screen.getByRole("button", { name: "L" })).toBeDisabled();

      await userEvent.click(screen.getByTitle("white"));

      expect(screen.getByRole("button", { name: "L" })).toBeEnabled();
      expect(screen.getByRole("button", { name: "M" })).toBeDisabled();
    });

    it("limits the quantity by the chosen variant, not the product total", async () => {
      render(<Detail />);

      await userEvent.click(screen.getByRole("button", { name: "M" }));
      const plus = screen.getByRole("button", { name: "+" });
      await userEvent.click(plus);

      expect(plus).toBeDisabled();
      expect(screen.getByText("● В наличии · 2 шт")).toBeInTheDocument();
    });

    it("shows the promotion on the variant's own price", async () => {
      render(<Detail />);

      await userEvent.click(screen.getByTitle("white"));
      await userEvent.click(screen.getByRole("button", { name: "XL" }));

      expect(screen.getAllByText("−25%").length).toBeGreaterThan(0);
      expect(screen.getAllByText(/20\s000/).length).toBeGreaterThan(0);
    });

    it("shows the variant's own price without the discount", async () => {
      render(<Detail />);

      await userEvent.click(screen.getByTitle("white"));
      await userEvent.click(screen.getByRole("button", { name: "L" }));

      expect(screen.getAllByText(/15\s000/).length).toBeGreaterThan(0);
      expect(screen.queryByText("−25%")).not.toBeInTheDocument();
    });
  });
});
