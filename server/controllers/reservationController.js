const Reservation = require('../models/Reservation')
const Accommodation = require('../models/Accommodation')

const createReservation = async (req, res) => {
  try {
    const { accommodation, checkIn, checkOut, guests, totalPrice } = req.body

    const listing = await Accommodation.findById(accommodation)
    if (!listing) {
      return res.status(404).json({ message: 'listing not found' })
    }

    const reservation = await Reservation.create({
      accommodation,
      user: req.user.userId,
      host: listing.host,
      checkIn,
      checkOut,
      guests,
      totalPrice
    })

    res.status(201).json(reservation)
  } catch (err) {
    res.status(400).json({ message: err.message })
  }
}

const getReservationsByHost = async (req, res) => {
  try {
    const reservations = await Reservation.find({ host: req.user.userId })
      .populate('accommodation')
      .populate('user', 'username email')
    res.json(reservations)
  } catch (err) {
    res.status(500).json({ message: 'something went wrong' })
  }
}

const getReservationsByUser = async (req, res) => {
  try {
    const reservations = await Reservation.find({ user: req.user.userId })
      .populate('accommodation')
    res.json(reservations)
  } catch (err) {
    res.status(500).json({ message: 'something went wrong' })
  }
}

const getAllReservations = async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ message: 'admin only' })
    }

    const reservations = await Reservation.find()
      .populate('accommodation')
      .populate('user', 'username email')
    res.json(reservations)
  } catch (err) {
    res.status(500).json({ message: 'something went wrong' })
  }
}

const deleteReservation = async (req, res) => {
  try {
    const reservation = await Reservation.findById(req.params.id)

    if (!reservation) {
      return res.status(404).json({ message: 'reservation not found' })
    }

    const isGuest = reservation.user.toString() === req.user.userId
    const isHost = reservation.host.toString() === req.user.userId
    const isAdmin = req.user.role === 'admin'

    if (!isGuest && !isHost && !isAdmin) {
      return res.status(403).json({ message: 'not allowed to delete this reservation' })
    }

    await reservation.deleteOne()
    res.json({ message: 'reservation deleted' })
  } catch (err) {
    res.status(500).json({ message: 'something went wrong' })
  }
}

module.exports = {
  createReservation,
  getReservationsByHost,
  getReservationsByUser,
  getAllReservations,
  deleteReservation
}