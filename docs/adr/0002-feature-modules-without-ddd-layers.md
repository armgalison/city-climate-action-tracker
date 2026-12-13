# Nest feature modules without DDD layers

The backend is split by domain, one Nest module for each feature, with controller, service, DTOs and entities inside it, as the Nest documentation suggests. TypeORM entities are used directly, and only the rules with real logic, such as the progress calculation, are separate pure functions.

We considered `domain`, `application` and `infrastructure` layers in each module, with domain objects mapped to ORM entities. The domain is two tables and one calculation, so the mapping would be most of the code. If a module grows rules that depend on persistence details, give that module layers first.
