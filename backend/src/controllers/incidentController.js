import Incident from '../models/Incident.js';
import { asyncHandler } from '../utils/asyncHandler.js';

function serializeIncident(incident) {
  return {
    id: incident.id,
    incidentType: incident.incidentType,
    title: incident.title,
    location: incident.location,
    description: incident.description,
    severity: incident.severity,
    photoUrl: incident.photoUrl,
    reporter: incident.reporter,
    createdAt: incident.createdAt,
  };
}

export const createIncident = asyncHandler(async (req, res) => {
  const incident = await Incident.create({
    incidentType: req.body.incidentType,
    title: req.body.title,
    location: req.body.location,
    description: req.body.description,
    severity: req.body.severity || 'medium',
    photoUrl: req.body.photoUrl,
    reporter: req.user._id,
  });

  res.status(201).json({ incident: serializeIncident(incident) });
});

export const listIncidents = asyncHandler(async (req, res) => {
  const filter = req.user.role === 'podLeader' || req.user.role === 'admin'
    ? {}
    : { reporter: req.user._id };

  const incidents = await Incident.find(filter)
    .sort({ createdAt: -1 })
    .lean();

  res.json({
    incidents: incidents.map(serializeIncident),
  });
});

