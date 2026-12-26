/** Seller dashboard routes shared by pages, forms and redirects. */
export const SELLER_HOME = "/dashboard/seller"
export const SELLER_LISTINGS_PATH = "/dashboard/seller/listings"
export const NEW_LISTING_PATH = "/dashboard/seller/listings/create"

export function editListingPath(id: string): string {
  return `${SELLER_LISTINGS_PATH}/${id}/edit`
}
