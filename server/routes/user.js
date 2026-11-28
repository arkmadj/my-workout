import express from 'express'
import mongodb from 'mongodb'
import {
  getUserByQuery,
  updateUserByQuery,
  getExercisesByAggregation,
} from '../db/db-helper.js'
import { getQuery } from './exercises.ts'

const { Router } = express
const { ObjectId } = mongodb
const router = Router()

const parseUser = (user) => ({
  equipment: user.equipment,
  workouts: user.workouts,
  slug: user.slug,
  email: user.email,
})

const isEmpty = (subject) => {
  switch (typeof subject) {
    case 'object':
      return Object.keys(subject).length === 0
    case 'string':
      return subject === ''
    default:
      return false
  }
}

const isDefined = (value) => typeof value !== 'undefined' && value !== null

// GET current user
router.get('/', async (req, res) => {
  if (!req.isAuthenticated() || !req.user?.email) {
    return res.status(401).json({})
  }

  try {
    const [user] = await getUserByQuery({ email: req.user.email })
    if (!user) {
      return res.status(401).json({})
    }
    res.status(200).json(parseUser(user))
  } catch (error) {
    console.error('Error fetching user:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// PUT update current user
router.put('/', async (req, res) => {
  if (!req.isAuthenticated() || !req.user?.email) {
    return res.status(401).json({})
  }

  try {
    const update = parseUser(req.body)
    await updateUserByQuery({ email: req.user.email }, update)
    res.status(200).json(parseUser(req.body))
  } catch (error) {
    console.error('Error updating user:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// GET user by slug
router.get('/:slug', async (req, res) => {
  const { slug } = req.params

  if (!isDefined(slug) || isEmpty(slug)) {
    return res.status(404).json({
      message: 'Not found',
      error: 'No slug provided',
    })
  }

  try {
    const [user] = await getUserByQuery(
      { slug },
      { email: 0, password: 0, equipment: 0, _id: 0 }
    )

    if (!user) {
      return res.status(404).json({
        message: 'Not found',
        error: 'User not found',
      })
    }

    const ids = user.workouts.map((w) => w.exercises.map((e) => e.id)).flat()
    const query = getQuery([
      {
        _id: {
          $in: ids.map((e) => new ObjectId(e)),
        },
      },
    ])

    const workouts = await getExercisesByAggregation(query)

    return res.status(200).json({
      ...user,
      workouts: {
        ...user.workouts.map((w) => ({
          ...w,
          exercises: w.exercises.map((e) => ({
            ...e,
            ...workouts.find((w) => w._id.toString() === e.id.toString()),
          })),
        })),
      },
    })
  } catch (error) {
    console.error('Error fetching user by slug:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

// PATCH user slug
router.patch('/:slug', async (req, res) => {
  const { slug } = req.params

  if (!isDefined(slug) || isEmpty(slug)) {
    return res.status(404).json({
      message: 'Not found',
      error: 'No slug provided',
    })
  }

  if (!req.isAuthenticated() || !req.user?.email) {
    return res.status(401).json({ error: 'Unauthorized' })
  }

  try {
    const [user] = await getUserByQuery({ slug }, { email: 0, password: 0 })

    if (!user) {
      return res.status(404).json({
        message: 'Not found',
        error: 'User not found',
      })
    }

    const [alreadyExists] = await getUserByQuery({ slug: req.body.slug })
    if (alreadyExists) {
      return res.status(409).json({
        message: 'Conflict',
        error: 'Slug already exists',
      })
    }

    const update = { slug: req.body.slug }
    await updateUserByQuery({ email: req.user.email }, update)
    return res.status(200).json(user)
  } catch (error) {
    console.error('Error updating slug:', error)
    res.status(500).json({ error: 'Internal server error' })
  }
})

export default router
