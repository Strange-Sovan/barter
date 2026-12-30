import { useQuery } from '@tanstack/react-query'
import { Link } from 'react-router-dom'
import { Gavel } from 'lucide-react'
import { apiClient } from '@/api/client'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { EmptyState, ErrorState, LoadingState } from '@/components/common/StateViews'
import { formatDate, formatPrice } from '@/lib/format'

export function MyBidsPage() {
  const bidsQuery = useQuery({
    queryKey: ['my-bids'],
    queryFn: async () => (await apiClient.get('/auctions/my-bids')).data.data || [],
  })

  if (bidsQuery.isLoading) return <LoadingState label="Loading your bids..." />
  if (bidsQuery.isError) return <ErrorState message={bidsQuery.error.message} onRetry={bidsQuery.refetch} />

  const bids = bidsQuery.data || []

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold tracking-tight">My Bids</h1>
        <p className="text-sm text-muted-foreground">Track your active, won, and past auction bids.</p>
      </div>

      {bids.length === 0 ? (
        <EmptyState icon={Gavel} title="No bids yet" description="Place a bid on any live auction listing." />
      ) : (
        <div className="space-y-3">
          {bids.map((b) => (
            <Card key={b.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4">
                <div className="space-y-1">
                  <Link to={`/listings/${b.listing_id}`} className="font-semibold hover:text-primary">
                    {b.title}
                  </Link>
                  <p className="text-sm font-medium text-primary">Your bid: {formatPrice(b.amount)}</p>
                  <p className="text-xs text-muted-foreground">
                    Current high: {formatPrice(b.current_amount)} · Placed {formatDate(b.created_at)}
                  </p>
                </div>
                <Badge variant="outline" className="capitalize">{b.status}</Badge>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}
