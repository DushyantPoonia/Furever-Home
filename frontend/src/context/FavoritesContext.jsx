import { createContext, useContext, useEffect, useState } from 'react'
import { authEvents, extractPayload, userService } from '../services/api'

const FavoritesContext = createContext(null)

const isMongoId = (value) => typeof value === 'string' && /^[a-f\d]{24}$/i.test(value)
const normalizeFavorites = (response) => {
  const payload = extractPayload(response)

  if (Array.isArray(payload)) {
    return payload
  }

  return payload?.favorites || response?.data?.favorites || []
}

export function FavoritesProvider({ children }) {
  const [favoriteIds, setFavoriteIds] = useState([])
  const [favoritePets, setFavoritePets] = useState([])
  const [isLoaded, setIsLoaded] = useState(false)
  const [token, setToken] = useState(() => localStorage.getItem('token'))

  useEffect(() => {
    const syncToken = () => {
      setToken(localStorage.getItem('token'))
    }

    window.addEventListener(authEvents.AUTH_STATE_EVENT, syncToken)
    window.addEventListener('storage', syncToken)

    return () => {
      window.removeEventListener(authEvents.AUTH_STATE_EVENT, syncToken)
      window.removeEventListener('storage', syncToken)
    }
  }, [])

  useEffect(() => {
    let isMounted = true

    const loadFavorites = async () => {
      if (!token) {
        if (isMounted) {
          setFavoriteIds([])
          setFavoritePets([])
          setIsLoaded(true)
        }
        return
      }

      try {
        const response = await userService.getFavorites()
        const favorites = normalizeFavorites(response)
        const ids = favorites
          .map((pet) => pet?._id || pet?.id)
          .filter(Boolean)

        if (isMounted) {
          setFavoriteIds(ids)
          setFavoritePets(favorites)
        }
      } catch (error) {
        console.error('Failed to load favorites:', error)
        if (isMounted) {
          setFavoriteIds([])
          setFavoritePets([])
        }
      } finally {
        if (isMounted) {
          setIsLoaded(true)
        }
      }
    }

    loadFavorites()

    return () => {
      isMounted = false
    }
  }, [token])

  const toggleFavorite = async (petId, petData = null) => {
    if (!petId) {
      return false
    }

    const normalizedPetId = String(petId)
    const wasFavorite = favoriteIds.includes(normalizedPetId)
    const previousFavoritePets = favoritePets
    const optimisticPet =
      petData && !wasFavorite
        ? {
            ...petData,
            _id: petData._id || petData.id || normalizedPetId,
          }
        : null

    setFavoriteIds((currentIds) =>
      wasFavorite
        ? currentIds.filter((id) => id !== normalizedPetId)
        : [...currentIds, normalizedPetId]
    )

    setFavoritePets((currentPets) =>
      wasFavorite
        ? currentPets.filter((pet) => String(pet._id || pet.id) !== normalizedPetId)
        : optimisticPet
          ? [...currentPets, optimisticPet]
          : currentPets
    )

    if (!token || !isMongoId(normalizedPetId)) {
      return !wasFavorite
    }

    try {
      if (wasFavorite) {
        await userService.removeFromFavorites(normalizedPetId)
      } else {
        await userService.addToFavorites(normalizedPetId)
      }

      const response = await userService.getFavorites()
      const favorites = normalizeFavorites(response)
      const ids = favorites
        .map((pet) => pet?._id || pet?.id)
        .filter(Boolean)

      setFavoriteIds(ids)
      setFavoritePets(favorites)

      return !wasFavorite
    } catch (error) {
      setFavoriteIds((currentIds) =>
        wasFavorite
          ? [...currentIds, normalizedPetId]
          : currentIds.filter((id) => id !== normalizedPetId)
      )
      setFavoritePets(previousFavoritePets)

      console.error('Failed to sync favorites:', error)
      throw error
    }
  }

  return (
    <FavoritesContext.Provider
      value={{
        favoriteIds,
        favoritePets,
        isLoaded,
        toggleFavorite,
      }}
    >
      {children}
    </FavoritesContext.Provider>
  )
}

export function useFavorites() {
  const context = useContext(FavoritesContext)

  if (!context) {
    throw new Error('useFavorites must be used within FavoritesProvider')
  }

  return context
}
