import { Component, OnInit, ViewChild } from '@angular/core';
import { MatDialog } from '@angular/material/dialog';
import { AddRoleComponent } from './add-role/add-role.component';
import { EncryptionService } from '../../core/encryption.service';
import { RolesService } from './roles.service';
import { HttpStatusCode } from '@angular/common/http';
import { MatTableDataSource } from '@angular/material/table';
import { MatPaginator, PageEvent } from '@angular/material/paginator';
import { MatSort, Sort } from '@angular/material/sort';
import { CommonService } from '../../core/common.service';
import { AlertComponent } from '../../shared/components/alert/alert.component';
import { MessageEnum } from '../../shared/enum/message.enum';

@Component({
  selector: 'app-roles',
  templateUrl: './roles.component.html',
  styleUrls: ['./roles.component.scss']
})
export class RolesComponent implements OnInit {

  // Table data source for Material Table
  dataSource = new MatTableDataSource<any>([]);

  // Columns to be displayed in the table
  displayedColumns: string[] = ['name', 'modules'];

  totalCount: number = 0;
  pageSize: number = 50;
  pageNo: number = 0;
  sortColumn: string = 'name';
  sortOrder: 'asc' | 'desc' = 'asc';

  isLoader: boolean = false;

  /** Reference to the Material Paginator for handling pagination */
  @ViewChild(MatPaginator) paginator!: MatPaginator;

  @ViewChild(MatSort) sort!: MatSort;

  constructor(
    private dialog: MatDialog,
    public commonService: CommonService,
    private rolesService: RolesService
  ) { }

  /**
   * Lifecycle hook - called when component is initialized
   * Loads all roles from the server.
   */
  async ngOnInit(): Promise<void> {
    await this.getAllRoles();
    this.dataSource.paginator = this.paginator;
    this.dataSource.sort = this.sort;

    if (this.commonService.isAdmin) {
      this.displayedColumns.push('actions');
    }
  }

  /**
   * Opens the "Add Role" dialog for creating or editing a role.
   * @param roleId The ID of the role to edit; pass `0` for a new role.
   */
  openAddRoleDialog(roleId: number) {
    const dialogRef = this.dialog.open(AddRoleComponent, {
      width: '500px',
      disableClose: true, // Prevent closing without user action
      data: { roleId: roleId } // Pass roleId to the dialog
    });

    dialogRef.afterClosed().subscribe(async (result) => {
      // If the dialog returns a truthy value (role added/edited successfully)
      if (result) {
        // You could refresh the role list here if required
        await this.getAllRoles();
      }
    });
  }

  /**
   * Deletes a role from the system after confirmation.
   * @param role The role object containing at least the `id`.
   */
  async deleteRole(role: any) {
    const alretDialogRef = this.dialog.open(AlertComponent, {
      data: {
        title: 'Warning',
        message: `Are you sure want to  delete the role: ${role.name}`
      },
      width: '300px'
    });

    alretDialogRef.afterClosed().subscribe(async (isConfirm: boolean) => {
      if (isConfirm) {
        const params = { roleId: role.id };
        // Step 1: Send delete request to API
        const response = await this.rolesService.deleteRole(params);

        if (response) {
          // Step 2: Parse JSON data
          const { status, statusCode, message } = response;

          // Step 3: Handle response based on API status
          if (statusCode === HttpStatusCode.Ok && status === 'success') {
            this.commonService.showSuccess(message);
            await this.getAllRoles(); // Refresh the table after deletion
          } else {
            this.commonService.showError(message); // Show error message
          }
        }
      }
    });
  }

  /**
   * Fetches all roles from the server and updates the table data.
   */
  async getAllRoles() {
    try {
      const params = {
        sortColumn: this.sortColumn, // Column to sort by
        sortOrder: this.sortOrder,   // Sorting direction
        search: "",         // Search keyword (empty for all)
        pageSize: this.pageSize,       // Number of records per page
        pageNo: this.pageNo           // Page number
      };
      this.isLoader = true;
      // Step 1: Send API request to fetch roles
      const response = await this.rolesService.getAllRoles(params);

      if (response) {
        // Step 2: Parse JSON data
        const { status, statusCode, message, data } = response;

        // Step 3: Check if request was successful
        if (statusCode === HttpStatusCode.Ok && status === 'success') {
          // Step 4: Map server response to table data structure
          const roles = data.roles?.map((role: any) => ({
            id: role.id,
            name: role.role_name,
            modules: role.modules
          })) || [];
          this.dataSource = new MatTableDataSource(roles)
          this.totalCount = data.totalCount;
        } else {
          this.commonService.showError(message); // Display error if request failed
        }
      }
    } catch (error) {
      this.commonService.showError(MessageEnum.INTERNAL_SERVER_ERROR);
    } finally {
      this.isLoader = false;
    }
  }

  /**
   * Handles the pagination event triggered by the Angular Material paginator.
   * Updates the current page size and page number, then reloads the user data accordingly.
   * @param event - The PageEvent object containing the new page size and page index.
   */
  handlePage(event: PageEvent) {
    this.pageSize = Number(event.pageSize);
    this.pageNo = Number(event.pageIndex);
    this.getAllRoles();  // Reload roles based on updated pagination parameters
  }

  /**
   * Handles the sorting event triggered by the Angular Material sort header.
   * Updates the sorting column and order; if sorting is cleared, it applies default sorting.
   * Then reloads the user data with the new sorting applied.
   * @param event - The Sort event object containing the active column and direction.
   */
  handleSort(event: Sort) {
    let sortColumn = event.active;
    let sortOrder: 'asc' | 'desc' = event.direction as 'asc' | 'desc';

    // If no sorting is applied (i.e., user clears sorting), set default sorting values
    if (!sortColumn || !sortOrder) {
      sortColumn = 'name';   // Default sort column
      sortOrder = 'asc';     // Default sort order
    }

    // Update the component's sorting parameters
    this.sortColumn = sortColumn;
    this.sortOrder = sortOrder;

    this.getAllRoles();  // Reload roles based on updated sorting parameters
  }
}
