import { useState } from 'react'
import { Link, useNavigate, useParams } from 'react-router-dom'
import { useMutation } from '@tanstack/react-query'
import { toast } from 'sonner'
import { ArrowLeft, Heart, MapPin, MessageSquare, Package, ShoppingCart, Wrench } from 'lucide-react'
import { apiClient } from '@/api/client'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { ErrorState, LoadingState } from '@/components/common/StateViews'
import { SELLING_MODE_LABELS } from '@/lib/constants'
import { formatDate, formatPrice, resolveImageUrl } from '@/lib/format'
import { useToggleWishlist, useWishlist } from '@/features/wishlist/hooks'
import { useAddToCart } from '@/features/cart/hooks'
import { useAuthStore } from '@/store/auth-store'
import { useCatalogItem } from '../hooks'

export function ListingDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const user = useAuthStore((s) => s.user)
  const { data: item, isLoading, isError, error, refetch } = useCatalogItem(id)
  const wishlistQuery = useWishlist()
  const toggleWishlist = useToggleWishlist()
  const addToCart = useAddToCart()
  const [activeIndex, setActiveIndex] = useState(0)

  const startChat = useMutation({
    mutationFn: (listingId) =>
      apiClient.post('/chat/conversations', { listing_id: listingId }),
    onSuccess: (res) => {
      const convId = res.data?.data?.id
      if (convId) navigate(`/chat/${convId}`)
      else navigate('/chat')
    },
    onError: (err) => toast.error(err.message || 'Could not start chat.'),
  })

  if (isLoading) return <LoadingState label="Loading listing..." />
  if (isError || !item) {
    return (
      <ErrorState
        message={error?.message || 'Listing not found.'}
        onRetry={refetch}
      />
    )
  }

  const images = item.images || []
  const mainImage = resolveImageUrl(
    images[activeIndex]?.image_url || item.primary_image || images[0]?.image_url,
  )
  const location = [item.city, item.state, item.pincode].filter(Boolean).join(', ')
  const wishlistIds = new Set((wishlistQuery.data || []).map((w) => w.listing_id))
  const isWishlisted = wishlistIds.has(item.id)

  return (
    <div className="space-y-6">
      <Link
        to="/listings"
        className="inline-flex items-center gap-1.5 text-sm text-muted-foreground hover:text-foreground"
      >
        <ArrowLeft className="h-4 w-4" /> Back to listings
      </Link>

      <div className="grid gap-8 lg:grid-cols-[1.2fr_1fr]">
        <div className="space-y-3">
          <div className="aspect-[4/3] overflow-hidden rounded-xl border bg-muted">
            {mainImage ? (
              <img src={mainImage} alt={item.title} className="h-full w-full object-cover" />
            ) : (
              <div className="flex h-full w-full items-center justify-center text-muted-foreground">
                {item.listing_type === 'service' ? (
                  <Wrench className="h-12 w-12 opacity-40" />
                ) : (
                  <Package className="h-12 w-12 opacity-40" />
                )}
              </div>
            )}
          </div>
          {images.length > 1 ? (
            <div className="flex gap-2 overflow-x-auto pb-1">
              {images.map((img, idx) => (
                <button
                  key={img.id || idx}
                  type="button"
                  onClick={() => setActiveIndex(idx)}
                  className={`h-16 w-20 shrink-0 overflow-hidden rounded-lg border-2 ${
                    idx === activeIndex ? 'border-primary' : 'border-transparent'
                  }`}
                >
                  <img
                    src={resolveImageUrl(img.image_url)}
                    alt=""
                    className="h-full w-full object-cover"
                  />
                </button>
              ))}
            </div>
          ) : null}
        </div>

        <div className="space-y-5">
          <div className="flex flex-wrap items-center gap-2">
            <Badge variant="outline" className="capitalize">{item.listing_type}</Badge>
            <Badge>{SELLING_MODE_LABELS[item.selling_mode] || item.selling_mode}</Badge>
            {item.is_price_negotiable ? <Badge variant="secondary">Negotiable</Badge> : null}
          </div>

          <div>
            <h1 className="text-2xl font-bold tracking-tight sm:text-3xl">{item.title}</h1>
            <p className="mt-2 text-2xl font-bold text-primary">
              {formatPrice(item.price, item.currency)}
            </p>
          </div>

          {location ? (
            <p className="flex items-center gap-1.5 text-sm text-muted-foreground">
              <MapPin className="h-4 w-4" /> {location}
            </p>
          ) : null}

          <div className="flex flex-wrap gap-3">
            {item.selling_mode !== 'auction' ? (
              <Button
                className="gap-2"
                disabled={addToCart.isPending}
                onClick={() => {
                  if (!user) {
                    toast.error('Please sign in to add items to cart.')
                    navigate('/login')
                    return
                  }
                  addToCart.mutate({ listingId: item.id, quantity: 1 })
                }}
              >
                <ShoppingCart className="h-4 w-4" />
                {addToCart.isPending ? 'Adding...' : 'Add to cart'}
              </Button>
            ) : null}

            <Button
              variant="outline"
              className="gap-2"
              disabled={startChat.isPending}
              onClick={() => {
                if (!user) {
                  toast.error('Please sign in to chat with the seller.')
                  navigate('/login')
                  return
                }
                startChat.mutate(item.id)
              }}
            >
              <MessageSquare className="h-4 w-4" />
              {startChat.isPending ? 'Opening...' : 'Chat / Negotiate'}
            </Button>

            <Button
              variant={isWishlisted ? 'secondary' : 'outline'}
              className="gap-2"
              onClick={() =>
                toggleWishlist.mutate({ listingId: item.id, isWishlisted })
              }
            >
              <Heart className={`h-4 w-4 ${isWishlisted ? 'fill-red-500 text-red-500' : ''}`} />
              {isWishlisted ? 'Saved' : 'Save'}
            </Button>
          </div>

          <Card>
            <CardContent className="space-y-2 p-4">
              <h2 className="text-sm font-semibold">Description</h2>
              <p className="whitespace-pre-line text-sm text-muted-foreground">
                {item.description}
              </p>
            </CardContent>
          </Card>

          {item.exchange_available && item.exchange_description ? (
            <Card>
              <CardContent className="space-y-1 p-4">
                <h2 className="text-sm font-semibold">Exchange preference</h2>
                <p className="text-sm text-muted-foreground">{item.exchange_description}</p>
              </CardContent>
            </Card>
          ) : null}

          <p className="text-xs text-muted-foreground">
            Posted {formatDate(item.published_at || item.created_at)}
          </p>
        </div>
      </div>
    </div>
  )
}
