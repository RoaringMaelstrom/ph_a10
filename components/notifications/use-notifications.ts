"use client"

import {
  keepPreviousData,
  useMutation,
  useQuery,
  useQueryClient,
  type QueryClient,
} from "@tanstack/react-query"
import { toast } from "sonner"

import { api, ApiError, getErrorMessage, type PaginationMeta } from "@/lib/api"
import {
  BELL_LIMIT,
  notificationKeys,
  notificationsApiQuery,
  UNREAD_POLL_MS,
  type AppNotification,
  type NotificationsFilters,
} from "@/lib/notifications"

export type NotificationsPage = {
  rows: AppNotification[]
  meta: PaginationMeta
}

type UnreadCount = { count: number }

async function fetchPage(
  filters: NotificationsFilters,
  limit?: number
): Promise<NotificationsPage> {
  const query = notificationsApiQuery(filters, limit)
  const { data, meta } = await api.get<AppNotification[]>("/notifications", {
    auth: true,
    query,
  })
  return {
    rows: data,
    meta: meta ?? {
      page: query.page,
      limit: query.limit,
      total: data.length,
      totalPages: data.length ? 1 : 0,
    },
  }
}

/** Signed out or banned: stop asking until the page reloads. */
function isAuthError(error: unknown): boolean {
  return (
    error instanceof ApiError && (error.status === 401 || error.status === 403)
  )
}

/** Unread count for the bell, polled while the tab is visible. */
export function useUnreadCount(userId: string) {
  return useQuery({
    queryKey: notificationKeys.unread(userId),
    queryFn: async () => {
      const { data } = await api.get<UnreadCount>(
        "/notifications/unread-count",
        { auth: true }
      )
      return data
    },
    staleTime: 0,
    refetchOnWindowFocus: true,
    refetchInterval: (query) =>
      isAuthError(query.state.error) ? false : UNREAD_POLL_MS,
  })
}

/** Newest notifications for the bell's panel, loaded when it opens. */
export function useLatestNotifications(userId: string, enabled: boolean) {
  return useQuery({
    queryKey: notificationKeys.latest(userId),
    queryFn: () => fetchPage({ view: "all", page: 1 }, BELL_LIMIT),
    enabled,
    staleTime: 0,
  })
}

/** One page of the notifications page. */
export function useNotificationsPage(
  userId: string,
  filters: NotificationsFilters
) {
  return useQuery({
    queryKey: notificationKeys.page(userId, filters),
    queryFn: () => fetchPage(filters),
    placeholderData: keepPreviousData,
    staleTime: 0,
    refetchOnWindowFocus: true,
  })
}

type Snapshot = [readonly unknown[], unknown][]

/** Marks rows read in every cached list and lowers the unread count. */
function markCached(
  queryClient: QueryClient,
  userId: string,
  isTarget: (notification: AppNotification) => boolean,
  unread: (count: number) => number
): Snapshot {
  const snapshot = queryClient.getQueriesData({
    queryKey: notificationKeys.user(userId),
  })
  for (const [key, data] of snapshot) {
    if (!data || typeof data !== "object") continue
    if ("rows" in data) {
      const page = data as NotificationsPage
      queryClient.setQueryData<NotificationsPage>(key, {
        ...page,
        rows: page.rows.map((row) =>
          isTarget(row) ? { ...row, isRead: true } : row
        ),
      })
    } else if ("count" in data) {
      const { count } = data as UnreadCount
      queryClient.setQueryData<UnreadCount>(key, {
        count: Math.max(0, unread(count)),
      })
    }
  }
  return snapshot
}

function restore(queryClient: QueryClient, snapshot: Snapshot | undefined) {
  for (const [key, data] of snapshot ?? []) queryClient.setQueryData(key, data)
}

/**
 * Mark one or all notifications read. Optimistic: the dot and the count
 * change at once, and come back with a toast if the API refuses.
 */
export function useMarkRead(userId: string) {
  const queryClient = useQueryClient()
  const userKey = notificationKeys.user(userId)

  const markOne = useMutation({
    mutationFn: async (notification: AppNotification) => {
      await api.patch(`/notifications/${notification._id}/read`, undefined, {
        auth: true,
      })
    },
    onMutate: async (notification) => {
      await queryClient.cancelQueries({ queryKey: userKey })
      return markCached(
        queryClient,
        userId,
        (row) => row._id === notification._id,
        (count) => (notification.isRead ? count : count - 1)
      )
    },
    onError: (error, _notification, snapshot) => {
      restore(queryClient, snapshot)
      toast.error(getErrorMessage(error))
    },
    onSettled: () => queryClient.invalidateQueries({ queryKey: userKey }),
  })

  const markAll = useMutation({
    mutationFn: async () => {
      await api.patch("/notifications/read-all", undefined, { auth: true })
    },
    onMutate: async () => {
      await queryClient.cancelQueries({ queryKey: userKey })
      return markCached(
        queryClient,
        userId,
        () => true,
        () => 0
      )
    },
    onError: (error, _variables, snapshot) => {
      restore(queryClient, snapshot)
      toast.error(getErrorMessage(error))
    },
    onSuccess: () => toast.success("All notifications marked as read"),
    onSettled: () => queryClient.invalidateQueries({ queryKey: userKey }),
  })

  return { markOne, markAll }
}
