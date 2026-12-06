# Deployment Checklist

## Pre-Deployment

- [ ] All tests passing locally (`make quality`)
- [ ] Environment variables documented in `.env.example`
- [ ] Dependencies locked (`uv.lock` up to date)
- [ ] README updated with deployment instructions
- [ ] API documentation generated (FastAPI `/docs` endpoint)
- [ ] Security audit completed (no exposed secrets)
- [ ] `.gitignore` includes `.env` and sensitive files
- [ ] Pre-commit hooks configured and working
- [ ] CI/CD pipeline runs successfully

## Optional backend deployment

A public walkthrough does not require a hosted backend. When operating a separate API, check the following before enabling queries.

- [ ] Build with the locked dependencies and start FastAPI on the host's listening port.
- [ ] Configure backend-only provider credentials, Redis, persistent Chroma storage and the embedding model.
- [ ] Allow the frontend origin in FastAPI.
- [ ] Verify that `/healthz` returns `{"status":"ok"}`.
- [ ] Confirm that an indexed document can be retrieved through `/api/v1/query`.
- [ ] Check logs for startup errors and confirm that `/metrics` is available.

## Vercel Frontend Deployment

### Pre-Deployment
- [ ] Frontend code in `frontend/` directory
- [ ] `package.json` and dependencies updated
- [ ] Environment variables documented

### Vercel Setup
- [ ] Repository imported to Vercel
- [ ] Root directory set to `frontend`
- [ ] Framework preset set to Next.js
- [ ] Build command verified (default: `next build`)
- [ ] Output directory verified (default: `.next`)

### Environment Variables
- [ ] `NEXT_PUBLIC_API_URL` - Leave unset for a walkthrough, or set to a verified hosted API URL before rebuilding
- [ ] Other frontend env vars set as needed

### Post-Deployment
- [ ] Build successful
- [ ] Preview deployment tested
- [ ] Production deployment live
- [ ] The public `/health` endpoint identifies the frontend. With no hosted API configured, check that the site shows the walkthrough and does not poll or submit queries.
- [ ] With a hosted backend configured, test a known-document query from the workbench and check for CORS errors.

## End-to-End Testing With a Configured Backend

### Functionality
- [ ] Test query submission from frontend
- [ ] Verify response includes answer and contexts
- [ ] Test A/B variant switching (if implemented)
- [ ] Test source citations display
- [ ] Test error handling (invalid queries, network errors)
- [ ] Test loading states and UI feedback

### Performance
- [ ] Query latency < 2 seconds (target: < 1.5s P99)
- [ ] No memory leaks observed
- [ ] ChromaDB responses fast (< 500ms)
- [ ] Redis cache working (check hit/miss rates)
- [ ] Prometheus metrics collecting properly

### Cross-Browser Testing
- [ ] Test on Chrome
- [ ] Test on Firefox
- [ ] Test on Safari
- [ ] Test on mobile devices

### Security
- [ ] HTTPS enabled on hosted endpoints
- [ ] CORS configured correctly (no wildcard in production)
- [ ] No sensitive data in client-side code
- [ ] API keys secured in environment variables
- [ ] Rate limiting considered (if needed)

## Monitoring & Observability

- [ ] Logs for deployed services accessible and monitored
- [ ] Prometheus metrics endpoint working
- [ ] Error tracking configured (optional: Sentry)
- [ ] Uptime monitoring configured (optional: UptimeRobot)
- [ ] Alert notifications set up for critical failures

## Documentation

- [ ] Deployment guide completed (`QUICK_START.md`)
- [ ] README includes deployment section
- [ ] API documentation accessible at `/docs`
- [ ] Environment variables documented
- [ ] Troubleshooting guide available

## Optional Enhancements

- [ ] Custom domain configured
- [ ] CDN configured for static assets
- [ ] Database backup strategy implemented
- [ ] Autoscaling enabled for production traffic
- [ ] Staging environment created
- [ ] CI/CD pipeline triggers automated deployments

## Post-Launch

- [ ] Announce deployment to team/users
- [ ] Monitor logs for first 24 hours
- [ ] Collect user feedback
- [ ] Review performance metrics
- [ ] Plan for future iterations

## Rollback Plan

In case of critical issues:
- [ ] Know how to rollback on Render (Events → Rollback)
- [ ] Know how to rollback on Vercel (Deployments → Redeploy previous)
- [ ] Have backup of environment variables
- [ ] Have backup of ChromaDB data (if applicable)
- [ ] Document rollback procedure for team

## Success Criteria

All items checked = Ready for production launch!

**Deployment Date**: _______________
**Deployed By**: _______________
**Backend URL**: _______________
**Frontend URL**: _______________
