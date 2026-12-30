import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query'
import { toast } from 'sonner'
import { Users } from 'lucide-react'
import { adminClient } from '@/api/admin-client'
import { Button } from '@/components/ui/button'
import { Badge } from '@/components/ui/badge'
import { Card, CardContent } from '@/components/ui/card'
import { EmptyState, ErrorState, LoadingState } from '@/components/common/StateViews'
import { formatDate } from '@/lib/format'

export function AdminUsersPage() {
  const qc = useQueryClient()
  const usersQuery = useQuery({
    queryKey: ['admin-users'],
    queryFn: async () => (await adminClient.get('/admin/users')).data.data || [],
  })

  const updateStatus = useMutation({
    mutationFn: ({ id, status }) => adminClient.patch(`/admin/users/${id}/status`, { status }),
    onSuccess: (res) => {
      qc.invalidateQueries({ queryKey: ['admin-users'] })
      toast.success(res.data?.message || 'User updated.')
    },
    onError: (err) => toast.error(err.message),
  })

  if (usersQuery.isLoading) return <LoadingState label="Loading users..." />
  if (usersQuery.isError) return <ErrorState message={usersQuery.error.message} onRetry={usersQuery.refetch} />

  const users = usersQuery.data || []

  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-bold tracking-tight">Users</h1>
      {users.length === 0 ? (
        <EmptyState icon={Users} title="No users found" />
      ) : (
        <div className="space-y-2">
          {users.map((u) => (
            <Card key={u.id}>
              <CardContent className="flex flex-wrap items-center justify-between gap-4 p-4">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-semibold">{u.name || 'Unnamed'}</span>
                    <Badge variant={u.status === 'active' ? 'secondary' : 'destructive'}>{u.status}</Badge>
                  </div>
                  <p className="text-xs text-muted-foreground">
                    {u.mobile} {u.email ? `· ${u.email}` : ''} · Joined {formatDate(u.created_at)}
                  </p>
                </div>
                <div className="flex gap-2">
                  {u.status === 'active' ? (
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => updateStatus.mutate({ id: u.id, status: 'suspended' })}
                    >
                      Suspend
                    </Button>
                  ) : (
                    <Button
                      size="sm"
                      onClick={() => updateStatus.mutate({ id: u.id, status: 'active' })}
                    >
                      Activate
                    </Button>
                  )}
                </div>
              </CardContent>
            </Card>
          ))}
        </div>
      )}
    </div>
  )
}

export default AdminUsersPage
