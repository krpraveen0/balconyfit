# balconyfit
A renter-friendly balcony garden planner that checks sunlight, space and day-by-day care before you buy plants.
# BalconyFit

BalconyFit helps a first-time renter in Hyderabad choose a small container garden that fits the usable floor space, observed sunlight, and care they can give on each day of the week.

A 35-minute weekly budget can cover the default two-pot example or leave three days uncovered. The difference is where the time lands. The planner makes that difference visible before you buy or plant anything.

## Run it

Use Node.js 24 or later.

```sh
npm ci
npm test
npm run build
npm start
```

Open http://127.0.0.1:4173. Choose **Away Fri–Sun**, then confirm helper coverage for Friday, Saturday, and Sunday one day at a time. Both example weeks keep 35 available minutes. The trip puts the plan on hold until all three days have coverage.

| Reproduce | Expected result |
| --- | --- |
| Normal week | Two pots, seven covered check days, 35 weekly minutes |
| Away Fri–Sun | Same space, light, and 35 weekly minutes, with three uncovered days |
| Confirm Friday and Sunday | Saturday remains uncovered |
| Confirm Saturday too | Three helper days and a workable schedule |
| Reset and set direct sunlight to 2 h | No crop fits the trial inputs, with a reason per crop |

## How the planner works

1. Screen three crop profiles for measured direct sun, usable soil depth, season, and pot footprint.
2. Try two-crop layouts first, then single pots. The layout uses one row of containers with a four-centimetre gap in the renter’s usable rectangle.
3. Check all seven days independently. Availability covers the task when it meets the combined check time, or when that day's helper is confirmed.
4. Return the first workable layout, or show a candidate layout with the exact uncovered days. If no crop fits, return the failing rules.

The example uses one shared setup minute and one minute per container for a daily moisture check. A check means observe and decide whether watering is needed. The model does not predict watering needs, yields, balcony load capacity, or the effects of a particular microclimate. Photos are illustrative. Crop thresholds, pot dimensions, and check times are trial assumptions and require validation in the renter’s conditions. No human comparison or harvest results have been measured.

Background references: [Telangana Horticulture urban crop guidance](https://horticulture.tg.nic.in/Ufarming/cropinfo.html) and [NC State Extension container growing](https://content.ces.ncsu.edu/mini-gardening).

## Deployment

The browser runs the planner and keeps the renter's inputs in the current page. AWS Amplify Gen 3 serves the static build from `dist/`. No server, database, API keys, or AI inference are required.

![AWS Amplify hosting and in-browser planner architecture](balconyfit-architecture.svg)

![Care replan sequence when a renter changes availability](balconyfit-care-replan.svg)

### AWS Agent Toolkit and Amplify Gen 3

The Amplify skill was installed through AWS CLI 2.44.0 for Codex and used to configure `amplify.jsonc`, the static build, and the preview deployment path. The build and planner tests run locally. Deployment requires an authorized AWS account and a verified Basic plan. Record the actual deployment URL, build time, and measured hosting cost after deploying.

```sh
aws agent-toolkit add-skill --skill-name aws-amplify --agent codex
aws amplifygen3 app list --region us-east-1
aws amplifygen3 app get --app balconyfit --region us-east-1
# For a new app, once account and plan are verified:
aws amplifygen3 create --name balconyfit --region us-east-1
aws amplifygen3 deploy --region us-east-1
```

[Amplify Gen 3 deployment documentation](https://docs.amplify.aws/gen3/guides/ai-agents/deploy/)

## License

[MIT](LICENSE) for the source code. The AWS icons in the architecture drawing identify the services and remain subject to AWS's [architecture icon terms](https://aws.amazon.com/architecture/icons/).
