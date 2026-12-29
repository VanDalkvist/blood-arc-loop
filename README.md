# Arc Loop on Blood

**The task: rewrite Arc Loop in Blood.** Start by understanding the intended product, then deliver it in independently valuable arcs. The design is expected to evolve as we learn what Blood can do and how the product should work.

## Why

The existing Arc Loop helps a developer turn an incomplete product idea into a versioned intention and let agents work on it through falsifiable questions, observations and decisions. A rewrite should preserve that value and accumulated evidence, instead of merely translating implementation files.

## Ideal state

An agent works through the Blood implementation: understand the current Vision, choose a useful Arc, test a prediction, recover interrupted work, inspect actual outcomes, revise a decision and reflect a reached result in Vision. Project-specific tools and learning remain available in the right context; historical evidence survives.

[Current native Vision v3](.arc-loop/vision/versions/vision-000003/vision.json) · [Vision v2](.arc-loop/vision/versions/vision-000002/vision.json) · [Initial Vision v1](.arc-loop/vision/versions/vision-000001/vision.json) · [Proposed product arcs and reference mapping](docs/product-slice.md)

**Status: Vision v3 0/9; first milestone 0/2.** First build the smallest working Blood Arc Loop lifecycle: Vision → Arc → question and prediction → assigned Run and real observations → assessment. Recovery follows once such work exists. No new implementation or active arcs. Blood is the explicit implementation target; the path to it is developed iteratively. The existing Arc Loop 0.41.1 remains a behavioral reference. No claimed compatibility, delivery or performance benefit yet.
