export const queryBuilder = async (Model, queryParams, options = {}) => {
    const {
        page = 1,
        limit = 10, 
        sortz = "createAt", 
        order = "desc",
        search, 
        searchFields = [],
        includeDeleted = false,
        ...filters
    } = queryParams;

    const {populate = []} = options;

    

}