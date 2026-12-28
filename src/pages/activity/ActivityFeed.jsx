import React, { useEffect, useMemo, useState } from 'react'
import EventRow from './EventRow'
import EmptyState from '../../components/EmptyState'
import { TableSkeleton } from '../../components/Skeleton'
import { EVENT_TYPES } from './eventTypes'

const SEARCH_DELAY_MS = 250

export default function ActivityFeed({ events, compact, loading, type, onTypeChange }) {
  const [query, setQuery] = useState('')
  const [appliedQuery, setAppliedQuery] = useState('')

  useEffect(() => {
    const timer = setTimeout(() => setAppliedQuery(query), SEARCH_DELAY_MS)
    return () => clearTimeout(timer)
  }, [query])

  const needle = appliedQuery.trim().toLowerCase()
  const filtered = useMemo(() => {
    return events.filter((event) => {
      if (type !== 'all' && event.type !== type) return false
      if (!needle) return true
      return (
        event.message.toLowerCase().includes(needle) ||
        event.actor.toLowerCase().includes(needle) ||
        event.target.toLowerCase().includes(needle)
      )
    })
  }, [events, type, needle])

  let content
  if (loading) {
    content = <TableSkeleton rows={12} columns={3} />
  } else if (filtered.length === 0) {
    content = <EmptyState title="No matching events" body={`Nothing in the last ${events.length} events matches your filters.`} />
  } else {
    content = (
      <div className={`feed ${compact ? 'feed--compact' : ''}`}>
        <div className="feed__summary">
          Showing {filtered.length} of {events.length}
        </div>
        <ul className="feed__list">
          {filtered.map((event) => (
            <EventRow key={event.id} event={event} compact={compact} />
          ))}
        </ul>
      </div>
    )
  }

  return (
    <>
      <div className="filters">
        <input
          type="search"
          className="input input--search"
          placeholder="Search by person, customer or message"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
          aria-label="Search activity"
        />
        <div className="chips">
          <button type="button" className={`chip ${type === 'all' ? 'is-active' : ''}`} onClick={() => onTypeChange('all')}>
            All
          </button>
          {EVENT_TYPES.map((entry) => (
            <button
              type="button"
              key={entry.type}
              className={`chip ${type === entry.type ? 'is-active' : ''}`}
              onClick={() => onTypeChange(entry.type)}
            >
              {entry.label}
            </button>
          ))}
        </div>
      </div>

      <div className="card">{content}</div>
    </>
  )
}