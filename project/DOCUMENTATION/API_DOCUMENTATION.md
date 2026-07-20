# API Documentation

VCS uses Supabase's auto-generated REST API (PostgREST), accessed through the `@supabase/supabase-js` client. All endpoints are scoped by Row Level Security.

Base URL: `https://<project>.supabase.co/rest/v1/`
Auth: `Authorization: Bearer <JWT>`, `apikey: <anon_key>`

## Authentication

### Sign Up
```ts
supabase.auth.signUp({ email, password, options: { data: { full_name, role } } })
```
Creates an `auth.users` row; a trigger inserts a `profiles` row.

### Sign In
```ts
supabase.auth.signInWithPassword({ email, password })
```
Returns a session JWT.

### Sign Out
```ts
supabase.auth.signOut()
```

## Cars

### List cars (with filters)
```ts
supabase.from('cars').select('*').eq('status','approved').eq('brand','Toyota').lte('price', 5000000).order('rating',{ascending:false})
```

### Get one car
```ts
supabase.from('cars').select('*').eq('id', id).maybeSingle()
```

### Create listing (seller)
```ts
supabase.from('cars').insert({ seller_id, brand, model, price, ... })
```
RLS requires `seller_id = auth.uid()`.

### Update / Delete (seller or admin)
```ts
supabase.from('cars').update({ status:'approved' }).eq('id', id)
supabase.from('cars').delete().eq('id', id)
```

## Reviews
```ts
supabase.from('reviews').select('*').eq('car_id', id)
supabase.from('reviews').insert({ car_id, user_id, user_name, rating, comment })
```

## Wishlist
```ts
supabase.from('wishlist').select('car_id').eq('user_id', uid)
supabase.from('wishlist').insert({ user_id, car_id })
supabase.from('wishlist').delete().eq('user_id', uid).eq('car_id', cid)
```

## Mechanics
```ts
supabase.from('mechanics').select('*').eq('city','Lahore').order('rating',{ascending:false})
```

## Comparisons
```ts
supabase.from('comparisons').insert({ user_id, car_ids: [id1, id2, id3] })
```

## Chat Messages
```ts
supabase.from('chat_messages').insert({ user_id, role:'user', content })
supabase.from('chat_messages').insert({ user_id, role:'assistant', content })
```

## Profiles
```ts
supabase.from('profiles').select('*').eq('id', uid).maybeSingle()
supabase.from('profiles').update({ phone, city }).eq('id', uid)
```

## Error Handling
All client calls return `{ data, error }`. The UI checks `error` and surfaces a toast notification. `maybeSingle()` is used for zero-or-one queries to avoid throwing on no match.
