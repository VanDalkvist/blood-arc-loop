# Fresh independent addressed lifecycle audit

Baseline 93b1e328631b033bf51985f3804a7afdf31cc917. Official Blood 0.0.21 ELF SHA256 a8fe8f6768acff965302366bd2bf280e3af307a7102fbf0b5b343c603713ad9b; actual reference CLI --version 0.41.1. Independent cold audit on disposable synthetic fixtures; no real project mutation.

| Actual differential control | Native baseline | Reference |
|---|---|---|
| Exact Arc create retry | allocated arc-000002 | returned arc-000001 |
| Same question/hypothesis, only falsifier changed | PLAN_CONFLICT exit 2 | new turn-000002 |
| Repeat same FAIL without address after addressed Run 1 return, Run 2 pending | exit 0, old FAIL written to Run 2 | exit 2 AMBIGUOUS_ASSIGNMENT, Run 2 result absent |
| Complete positive plus previous separate negative citation | REACHED_REQUIRES_PASS exit 2 | reached, decision-000001 |
| Explicit open ownerDecision and empty evidence | INVALID_IO_OR_DATA exit 2 | open, decision-000002 |

Critical native Run 2 assignment SHA 4a034ad7b4a6fc6ae2a7fea8eddd23dcbfba3edb046eb7c47b4671fe93a7a3e7; observations ae08119c5455d7e0178165582d87809caaa437cda3665c76b01b4c75bd811327; result c5d0bab01f021f0a3ed91a947095d8363970b54fd8ed87b4ed75f12cfd2a5f82. Native Run 2 stored FAIL with observed 'field absent' despite only Run 1 returned. Reference Run 2 result absent. Reference mixed judgement hash 6e944f116ace974f2135c9fd2f5aaf3b7f279c879a9f4c304ef6aa05ab16c10d.

Sources: baseline modules/arc/model.blood create/plan/observe/assess; pinned reference arc-actions/planning.js, arc-actions/index.js select, arc-outcome/index.js admitNew, records/schema.js. The first independent audit overlaps mixed negative citation; separate fresh corrective Turn covers remaining distinct material findings. Prior reached decisions unchanged.
