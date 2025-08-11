import { Injectable } from '@angular/core';
import { MatPaginatorIntl } from '@angular/material/paginator';

@Injectable()
export class CustomPaginatorIntl extends MatPaginatorIntl {
    override itemsPerPageLabel = 'Rows per page';
    override nextPageLabel = 'Next';
    override previousPageLabel = 'Previous';
    override firstPageLabel = 'First Page';
    override lastPageLabel = 'Last Page';

    override getRangeLabel = (page: number, pageSize: number, length: number): string => {
        if (length === 0 || pageSize === 0) {
            return `Page 0 of 0 — Total 0 records`;
        }

        const totalPages = Math.ceil(length / pageSize);
        return `Page ${page + 1} of ${totalPages} — Total ${length} records`;
    };
}
