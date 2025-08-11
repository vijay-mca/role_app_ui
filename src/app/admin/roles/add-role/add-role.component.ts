import { Component, ElementRef, Inject, OnInit, ViewChild } from '@angular/core';
import { FormArray, FormBuilder, FormControl, FormGroup, Validators } from '@angular/forms';
import { MatCheckboxChange } from '@angular/material/checkbox';
import { MAT_DIALOG_DATA, MatDialogRef } from '@angular/material/dialog';
import { RolesService } from '../roles.service';
import { HttpStatusCode } from '@angular/common/http';
import { CommonService } from '../../../core/common.service';
import { MessageEnum } from '../../../shared/enum/message.enum';

@Component({
  selector: 'app-add-role',
  templateUrl: './add-role.component.html',
  styleUrls: ['./add-role.component.scss']
})
export class AddRoleComponent implements OnInit {
  /** Reference to role name input field for focusing on validation errors */
  @ViewChild("refRoleName") private refRoleName!: ElementRef<HTMLInputElement>;

  /** Reference to module selection area for focusing on validation errors */
  @ViewChild("refModule") private refModule!: ElementRef<HTMLInputElement>;

  /** Reactive form group for role details */
  fgRole!: FormGroup;

  /** Tracks if a module checkbox was clicked */
  isModuleClicked: boolean = false;

  /** List of all available modules for selection */
  allModules: { id: number, name: string }[] = [];

  /** List of modules initially assigned to the role */
  selectedModules: string[] = [];

  /** List of modules removed from the role during editing */
  deletedModules: string[] = [];

  /** ID of the role being edited (0 if adding a new role) */
  roleId: number = 0;

  isLoader: boolean = false;

  constructor(
    @Inject(MAT_DIALOG_DATA) private data: any, // Passed data containing `roleId`
    private dialogRef: MatDialogRef<AddRoleComponent>,
    private fb: FormBuilder,
    private rolesService: RolesService,
    private commonService: CommonService,
  ) { }

  /**
   * Lifecycle hook: Initializes the role form, loads modules dropdown,
   * and fetches role details if editing.
   */
  async ngOnInit(): Promise<void> {
    this.fgRole = this.fb.group({
      roleName: ['', Validators.required],
      modules: this.fb.array([])
    });

    await this.modulesDropdown();

    if (this.data.roleId !== 0) {
      this.roleId = this.data.roleId;
      await this.getRole();
    }
  }

  /** Getter for role name form control */
  get fcRoleName(): FormControl {
    return this.fgRole.get('roleName') as FormControl;
  }

  /** Getter for modules form array */
  get faModules(): FormArray {
    return this.fgRole.get('modules') as FormArray;
  }

  /**
   * Handles module checkbox state changes.
   * @param event - Checkbox change event containing module ID and checked status.
   */
  onCheckboxChange(event: MatCheckboxChange) {
    this.isModuleClicked = true;
    const valueStr = event.source.value?.toString() ?? '';

    const wasOriginallySelected = this.selectedModules.some(id => id?.toString() === valueStr);

    if (event.checked) {
      const alreadyInForm = this.faModules.value.some((id: string) => id?.toString() === valueStr);
      if (!alreadyInForm) {
        this.faModules.push(this.fb.control(event.source.value));
      }
      this.deletedModules = this.deletedModules.filter(id => id?.toString() !== valueStr);
    } else {
      const indexInForm = this.faModules.controls.findIndex(control => control.value?.toString() === valueStr);
      if (indexInForm !== -1) {
        this.faModules.removeAt(indexInForm);
      }
      const alreadyMarked = this.deletedModules.some(id => id?.toString() === valueStr);
      if (wasOriginallySelected && !alreadyMarked) {
        this.deletedModules.push(event.source.value);
      }
    }
  }

  /**
   * Validates the role form and calls the add or update method accordingly.
   * @param event - The form submit event.
   * @returns boolean - Returns false if validation fails, true otherwise.
   */
  async submitRole(event: Event): Promise<any> {
    this.isModuleClicked = true;

    if (!this.fgRole.valid || this.faModules.length === 0) {
      if (!this.fcRoleName.valid) {
        this.refRoleName.nativeElement.focus();
      } else if (this.faModules.length === 0) {
        this.refModule.nativeElement.focus();
      }
      this.fgRole.markAllAsTouched();
      return false;
    }
    this.isLoader = true;
    if (this.data.roleId !== 0) {
      await this.updateRole();
    } else {
      await this.addRole();
    }
    this.isLoader = false;
    return true;
  }

  /**
   * Sends API request to add a new role.
   * Params sent to API:
   * - name: string (role name)
   * - modules: number[] (list of selected module IDs)
   */
  async addRole() {
    try {
      const params = {
        name: this.fcRoleName.value,
        modules: this.faModules?.value.map((module: string) => Number(module)) ?? []
      };

      const response = await this.rolesService.addRole(params);

      if (response?.statusCode === HttpStatusCode.Created && response.status === 'success') {
        this.commonService.showSuccess(response.message);
        this.dialogRef.close(true);
      } else if (response.statusCode === HttpStatusCode.Ok && response.status === 'role-exist') {
        this.refRoleName.nativeElement.focus();
        this.commonService.showError(response.message);
      } else {
        this.commonService.showError(response.message || 'Error adding role.');
      }
    } catch (error) {
      this.commonService.showError(MessageEnum.INTERNAL_SERVER_ERROR);
    }
  }

  /**
   * Fetches role details by ID and populates the form.
   * Params sent to API:
   * - roleId: number (ID of the role to fetch)
   */
  async getRole(): Promise<void> {
    try {
      const params = {
        roleId: this.data.roleId
      };

      this.isLoader = true;

      const response = await this.rolesService.getRole(params);

      if (response?.statusCode === HttpStatusCode.Ok && response.status === 'success') {
        this.fgRole.patchValue({ roleName: response.data.name });
        if (response.data.modules.length > 0) {
          response.data.modules.forEach((module: any) => {
            this.selectedModules.push(module.toString());
            this.faModules.push(this.fb.control(module.toString()));
          });
        }
      } else {
        this.commonService.showError(response.message || 'Failed to fetch role.');
      }
    } catch (error) {
      this.commonService.showError(MessageEnum.INTERNAL_SERVER_ERROR);
    } finally {
      this.isLoader = false;
    }
  }

  /**
   * Sends API request to update an existing role.
   * Params sent to API:
   * - roleId: number (ID of the role to update)
   * - name: string (updated role name)
   * - modules: number[] (currently selected module IDs)
   * - deletedModules: string[] (modules removed during edit)
   */
  async updateRole(): Promise<void> {
    try {
      const newModules = this.getNewModules();
      const params = {
        roleId: this.data.roleId,
        name: this.fcRoleName.value,
        modules: newModules ?? [],
        deletedModules: this.deletedModules
      };

      const response = await this.rolesService.updateRole(params);

      if (response?.statusCode === HttpStatusCode.Ok && response.status === 'success') {
        this.commonService.showSuccess(response.message);
        this.dialogRef.close(true);
      } else if (response.statusCode === HttpStatusCode.Ok && response.status === 'role-exist') {
        this.refRoleName.nativeElement.focus();
        this.commonService.showError(response.message);
      } else {
        this.commonService.showError(response.message || 'Error updating role.');
      }
    } catch (error) {
      this.commonService.showError(MessageEnum.INTERNAL_SERVER_ERROR);
    }
  }

  private getNewModules(): string[] {
    const currentModules = this.faModules.value; // form selected modules
    const originalModules = this.selectedModules; // modules from API (string[])

    // Convert both to strings for consistent comparison
    return currentModules.filter(
      (moduleId: string) => !originalModules.includes(moduleId)
    );
  }


  /** Closes the dialog without saving changes */
  cancel() {
    this.dialogRef.close(false);
  }

  /**
   * Loads available modules from the API for selection in the form.
   * Expected API response:
   * - modules: { id: number, name: string }[]
   */
  async modulesDropdown() {
    try {
      this.isLoader = true;
      const response = await this.rolesService.getModulesDropdown();

      if (response?.statusCode === HttpStatusCode.Ok && response.status === 'success') {
        this.allModules = response.data.modules?.map((module: any) => ({ id: module.id, name: module.name })) || [];
      } else {
        this.commonService.showError(response.message || 'Failed to load modules.');
      }
    } catch (error) {
      this.commonService.showError(MessageEnum.INTERNAL_SERVER_ERROR);
    } finally {
      this.isLoader = false;
    }
  }
}
