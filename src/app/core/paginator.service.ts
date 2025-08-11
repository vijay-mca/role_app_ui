import { Injectable } from '@angular/core';
import { MatPaginatorIntl } from '@angular/material/paginator';

/**
 * Custom paginator internationalization class to override
 * default labels and range text for Angular Material paginator.
 */
@Injectable()
export class CustomPaginatorIntl extends MatPaginatorIntl {
    /** Label for the 'items per page' dropdown */
    override itemsPerPageLabel = 'Rows per page';

    /** Label for the 'next page' button */
    override nextPageLabel = 'Next';

    /** Label for the 'previous page' button */
    override previousPageLabel = 'Previous';

    /** Label for the 'first page' button */
    override firstPageLabel = 'First Page';

    /** Label for the 'last page' button */
    override lastPageLabel = 'Last Page';

    /**
     * Returns the range label shown in the paginator footer.
     * Format: "Page X of Y — Total Z records"
     * 
     * @param page Current zero-based page index
     * @param pageSize Number of items per page
     * @param length Total number of items
     * @returns A formatted string describing current page and total records
     */
    override getRangeLabel = (page: number, pageSize: number, length: number): string => {
        if (length === 0 || pageSize === 0) {
            return `Page 0 of 0 — Total 0 records`;
        }

        const totalPages = Math.ceil(length / pageSize);
        return `Page ${page + 1} of ${totalPages} — Total ${length} records`;
    };
}
