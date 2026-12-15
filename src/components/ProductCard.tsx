// conponents/ProductCards.tsx
import React from "react";
import { IonCard, IonCardContent, IonButton, IonText } from "@ionic/react";

import { rupiahFormat, formatWeight } from "../hooks/formatting";
import { DataProduct, BASE_API_URL } from "../hooks/restAPIRequest";

// Redux
import { useDispatch, useSelector } from "react-redux";
import {
  addToCart,
  updateQty,
  removeFromCart,
  CartItem,
} from "../redux/cartSlice";
import { RootState } from "../redux/store";

import "./ProductCard.css";

interface ProductCardProps {
  product: DataProduct;
}

const ProductCard: React.FC<ProductCardProps> = ({ product }) => {
  const dispatch = useDispatch();
  const cartItems = useSelector((state: RootState) => state.cart.items);

  const subtotal = cartItems
    .filter((i) => i.product_id === product.id)
    .reduce((sum, i) => sum + i.subtotal, 0);

  const addVariant = (variant: any) => {
    dispatch(
      addToCart({
        variant_id: variant.variant_id,
        product_id: product.id,
        name: product.name,
        img: product.img,
        category_name: product.category_name,
        price: variant.price,
        quantity: 1,
        descriptions: product.descriptions,
        weight_grams: variant.weight_grams,
        subtotal: variant.price,
      }),
    );
  };

  const addMultipleVariant = (variant: any, count: number) => {
    dispatch(
      addToCart({
        variant_id: variant.variant_id,
        product_id: product.id,
        name: product.name,
        img: product.img,
        category_name: product.category_name,
        price: variant.price,
        quantity: count,
        descriptions: product.descriptions,
        weight_grams: variant.weight_grams,
        subtotal: variant.price * count,
      }),
    );
  };

  // =========== Arraging desctiptions
  const descriptionList = React.useMemo(() => {
    if (!product.descriptions) return [];
    return product.descriptions
      .split(",")
      .map((d) => d.trim())
      .filter((d) => d.length > 0);
  }, [product.descriptions]);

  const increase = (variant_id: number) => {
    const item = cartItems.find((i) => i.variant_id === variant_id);
    if (!item) return;

    dispatch(
      updateQty({
        variant_id,
        quantity: item.quantity + 1,
      }),
    );
  };

  const decrease = (variant_id: number) => {
    const item = cartItems.find((i) => i.variant_id === variant_id);
    if (!item) return;

    dispatch(
      updateQty({
        variant_id,
        quantity: item.quantity - 1,
      }),
    );
  };

  const remove = (variant_id: number) => {
    dispatch(removeFromCart(variant_id));
  };

  // MapLookup cartMap
  const cartMap = React.useMemo(() => {
    const map: Record<number, CartItem> = {};
    cartItems.forEach((i) => {
      map[i.variant_id] = i;
    });
    return map;
  }, [cartItems]);

  return (
    <IonCard className="product-card">
      {/* IMAGE */}
      <div className="product-img-container">
        <img
          src={`${BASE_API_URL}/uploads/products/${product.img}`}
          className="product-img"
        />
      </div>

      <IonCardContent>
        {/* NAME */}
        <IonText className="product-title">{product.name}</IonText>

        {descriptionList.length > 0 && (
          <ul className="product-description">
            {descriptionList.map((desc, i) => (
              <li key={i}>{desc}</li>
            ))}
          </ul>
        )}

        {/* VARIANTS */}
        {product?.variants?.map((v, idx) => {
          const item = cartMap[v.variant_id];
          const qty = item?.quantity ?? 0;

          const nameLower = product.name?.toLowerCase() || "";
          const isBorongProduct =
            nameLower.includes("dimsum") ||
            nameLower.includes("sushi") ||
            nameLower.includes("mochi") ||
            nameLower.includes("donat");

          return (
            <div
              key={`${product.id}-${v.variant_id}`}
              style={{
                borderBottom:
                  idx === (product.variants?.length ?? 0) - 1
                    ? "none"
                    : "1px dashed rgba(233, 226, 216, 0.8)",
                paddingBottom: "8px",
                paddingTop: "4px",
              }}
            >
              <div className="variant-row" style={{ borderBottom: "none" }}>
                <div className="variant-info">
                  <span className="variant-weight">
                    {v.variant_name ? v.variant_name : ""}
                  </span>
                  <span className="variant-weight">
                    {formatWeight(v.weight_grams)}
                  </span>

                  <span className="variant-price">{rupiahFormat(v.price)}</span>
                </div>

                <div className="variant-action">
                  {qty === 0 ? (
                    <IonButton size="small" onClick={() => addVariant(v)}>
                      +
                    </IonButton>
                  ) : (
                    <div className="qty-control">
                      <IonButton
                        color="danger"
                        size="small"
                        onClick={() => remove(v.variant_id)}
                      >
                        x
                      </IonButton>
                      <IonButton
                        size="small"
                        onClick={() => decrease(v.variant_id)}
                      >
                        -
                      </IonButton>

                      <span className="qty">{qty}</span>

                      <IonButton
                        size="small"
                        onClick={() => increase(v.variant_id)}
                      >
                        +
                      </IonButton>
                    </div>
                  )}
                </div>
              </div>

              {/* Multiple Add Buttons Row */}
              {isBorongProduct && (
                <div
                  className="multiple-add-row"
                  style={{
                    display: "flex",
                    gap: "6px",
                    justifyContent: "flex-end",
                    marginTop: "6px",
                    paddingRight: "2px",
                  }}
                >
                  {[2, 3, 4].map((count) => (
                    <IonButton
                      key={count}
                      size="small"
                      fill="outline"
                      style={{
                        margin: 0,
                        "--border-radius": "6px",
                        fontSize: "0.75rem",
                        height: "24px",
                        minHeight: "24px",
                        "--color": "var(--ion-color-primary)",
                        "--border-color": "var(--ion-color-primary)",
                      }}
                      onClick={() => addMultipleVariant(v, count)}
                    >
                      +{count}
                    </IonButton>
                  ))}
                </div>
              )}
            </div>
          );
        })}

        {/* SUBTOTAL */}
        {subtotal > 0 && (
          <div className="subtotal">SubTotal: {rupiahFormat(subtotal)}</div>
        )}
      </IonCardContent>
    </IonCard>
  );
};

export default React.memo(ProductCard);
