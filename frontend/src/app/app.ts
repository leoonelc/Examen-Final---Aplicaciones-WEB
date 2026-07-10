import { CommonModule } from '@angular/common';
import { HttpClient } from '@angular/common/http';
import { ChangeDetectorRef, Component, OnInit } from '@angular/core';
import { FormsModule } from '@angular/forms';
import { forkJoin } from 'rxjs';

type SectionKey = 'estudiantes' | 'rutas' | 'conductores' | 'vehiculos';
type ViewKey = 'dashboard' | 'gestion' | 'operacion' | 'reportes';
type ModalKey = 'registro' | 'reporte' | null;

interface FieldConfig {
  name: string;
  label: string;
  type: string;
  required?: boolean;
  placeholder?: string;
  options?: Array<{ label: string; value: string | number }>;
}

interface SectionConfig {
  key: SectionKey;
  label: string;
  icon: string;
  description: string;
  idKey: string;
  columns: Array<{ name: string; label: string }>;
  fields: FieldConfig[];
}

@Component({
  selector: 'app-root',
  imports: [CommonModule, FormsModule],
  templateUrl: './app.html',
  styleUrl: './app.css'
})
export class App implements OnInit {
  private readonly apiUrl = '/api';

  activeView: ViewKey = 'dashboard';
  activeSection: SectionKey = 'estudiantes';
  activeModal: ModalKey = null;
  records: Array<Record<string, any>> = [];
  allData: Record<SectionKey, Array<Record<string, any>>> = {
    estudiantes: [],
    rutas: [],
    conductores: [],
    vehiculos: [],
  };
  form: Record<string, any> = {};
  editingId: number | null = null;
  searchTerm = '';
  loading = false;
  resumen = {
    estudiantes: 0,
    rutas: 0,
    conductoresActivos: 0,
    vehiculosAsignados: 0,
    capacidadTotal: 0,
    ocupacionPromedio: 0,
    rutasEnServicio: 0,
  };
  private initialized = false;

  menuItems: Array<{ key: ViewKey; label: string; helper: string }> = [
    { key: 'dashboard', label: 'Inicio', helper: 'Resumen general' },
    { key: 'gestion', label: 'Gestion', helper: 'CRUD por modulo' },
    { key: 'operacion', label: 'Operacion', helper: 'Rutas y asignaciones' },
    { key: 'reportes', label: 'Reportes', helper: 'Indicadores y exportacion' },
  ];

  sections: SectionConfig[] = [
    {
      key: 'estudiantes',
      label: 'Estudiantes',
      icon: 'E',
      description: 'Datos del estudiante y contacto del acudiente',
      idKey: 'estudiante_id',
      columns: [
        { name: 'estudiante_id', label: 'ID' },
        { name: 'nombre', label: 'Nombre' },
        { name: 'grado', label: 'Grado' },
        { name: 'direccion', label: 'Direccion' },
        { name: 'telefono_acudiente', label: 'Acudiente' },
        { name: 'ruta_id', label: 'Ruta' },
      ],
      fields: [
        { name: 'nombre', label: 'Nombre', type: 'text', required: true },
        { name: 'grado', label: 'Grado', type: 'text', required: true, placeholder: 'Ej. 6A' },
        { name: 'direccion', label: 'Direccion', type: 'text', required: true },
        { name: 'telefono_acudiente', label: 'Telefono acudiente', type: 'tel', required: true },
        { name: 'ruta_id', label: 'Ruta asignada', type: 'select', required: true, options: [] },
      ],
    },
    {
      key: 'rutas',
      label: 'Rutas',
      icon: 'R',
      description: 'Zonas cubiertas y horarios de salida/llegada',
      idKey: 'ruta_id',
      columns: [
        { name: 'ruta_id', label: 'ID' },
        { name: 'nombre', label: 'Nombre' },
        { name: 'zona', label: 'Zona' },
        { name: 'hora_salida', label: 'Salida' },
        { name: 'hora_llegada', label: 'Llegada' },
      ],
      fields: [
        { name: 'nombre', label: 'Nombre', type: 'text', required: true },
        { name: 'zona', label: 'Zona', type: 'text', required: true },
        { name: 'hora_salida', label: 'Hora salida', type: 'time', required: true },
        { name: 'hora_llegada', label: 'Hora llegada', type: 'time', required: true },
      ],
    },
    {
      key: 'conductores',
      label: 'Conductores',
      icon: 'C',
      description: 'Licencias, telefonos y disponibilidad del personal',
      idKey: 'conductor_id',
      columns: [
        { name: 'conductor_id', label: 'ID' },
        { name: 'nombre', label: 'Nombre' },
        { name: 'licencia', label: 'Licencia' },
        { name: 'telefono', label: 'Telefono' },
        { name: 'estado', label: 'Estado' },
      ],
      fields: [
        { name: 'nombre', label: 'Nombre', type: 'text', required: true },
        { name: 'licencia', label: 'Licencia', type: 'text', required: true },
        { name: 'telefono', label: 'Telefono', type: 'tel', required: true },
        {
          name: 'estado',
          label: 'Estado',
          type: 'select',
          required: true,
          options: [
            { label: 'Activo', value: 'Activo' },
            { label: 'Disponible', value: 'Disponible' },
            { label: 'Inactivo', value: 'Inactivo' },
          ],
        },
      ],
    },
    {
      key: 'vehiculos',
      label: 'Vehiculos',
      icon: 'V',
      description: 'Placas, capacidad y conductor asignado',
      idKey: 'vehiculo_id',
      columns: [
        { name: 'vehiculo_id', label: 'ID' },
        { name: 'placa', label: 'Placa' },
        { name: 'capacidad', label: 'Capacidad' },
        { name: 'modelo', label: 'Modelo' },
        { name: 'conductor_id', label: 'Conductor' },
      ],
      fields: [
        { name: 'placa', label: 'Placa', type: 'text', required: true },
        { name: 'capacidad', label: 'Capacidad', type: 'number', required: true },
        { name: 'modelo', label: 'Modelo', type: 'text', required: true },
        { name: 'conductor_id', label: 'Conductor', type: 'select', required: true, options: [] },
      ],
    },
  ];

  constructor(
    private readonly http: HttpClient,
    private readonly cdr: ChangeDetectorRef,
  ) {
    this.initialize();
  }

  ngOnInit(): void {
    this.initialize();
  }

  initialize(): void {
    if (this.initialized) {
      return;
    }

    this.initialized = true;
    this.loadOverviewData();
    this.loadReferenceOptions();
    this.loadCurrentSection();
    this.loadSummary();
  }

  get currentSection(): SectionConfig {
    return this.sections.find((section) => section.key === this.activeSection) ?? this.sections[0];
  }

  get filteredRecords(): Array<Record<string, any>> {
    const term = this.searchTerm.trim().toLowerCase();

    if (!term) {
      return this.records;
    }

    return this.records.filter((record) =>
      Object.values(record).some((value) => String(value).toLowerCase().includes(term)),
    );
  }

  get recentStudents(): Array<Record<string, any>> {
    return this.allData.estudiantes.slice(-5).reverse();
  }

  get availableDriversCount(): number {
    return this.allData.conductores.filter((record) => record['estado'] === 'Disponible').length;
  }

  get inactiveDriversCount(): number {
    return this.allData.conductores.filter((record) => record['estado'] === 'Inactivo').length;
  }

  get vehiclesWithDriver(): Array<Record<string, any>> {
    return this.allData.vehiculos.map((vehicle) => ({
      ...vehicle,
      conductor_nombre: this.driverName(vehicle['conductor_id']),
    }));
  }

  get activeReport(): Array<{ label: string; value: string | number }> {
    const total = this.records.length;
    const firstColumn = this.currentSection.columns[1]?.name;
    const latest = this.records[total - 1]?.[firstColumn] ?? 'Sin datos';

    if (this.activeSection === 'estudiantes') {
      const rutasAsignadas = new Set(this.records.map((record) => record['ruta_id']).filter(Boolean)).size;
      return [
        { label: 'Matriculados', value: total },
        { label: 'Rutas usadas', value: rutasAsignadas },
        { label: 'Ultimo registro', value: latest },
      ];
    }

    if (this.activeSection === 'rutas') {
      return [
        { label: 'Rutas activas', value: total },
        { label: 'Primera salida', value: this.records[0]?.['hora_salida'] ?? 'N/A' },
        { label: 'Ultima llegada', value: this.records[total - 1]?.['hora_llegada'] ?? 'N/A' },
      ];
    }

    if (this.activeSection === 'conductores') {
      const disponibles = this.records.filter((record) => record['estado'] === 'Disponible').length;
      return [
        { label: 'Conductores', value: total },
        { label: 'Disponibles', value: disponibles },
        { label: 'Ultimo registro', value: latest },
      ];
    }

    const capacidad = this.records.reduce((sum, record) => sum + Number(record['capacidad'] || 0), 0);
    return [
      { label: 'Vehiculos', value: total },
      { label: 'Cupos', value: capacidad },
      { label: 'Ultima placa', value: this.records[total - 1]?.['placa'] ?? 'N/A' },
    ];
  }

  selectSection(key: SectionKey): void {
    this.activeView = 'gestion';
    this.activeSection = key;
    this.searchTerm = '';
    this.resetForm();
    this.loadCurrentSection();
  }

  selectView(key: ViewKey): void {
    this.activeView = key;
    if (key === 'gestion') {
      this.loadCurrentSection();
    }
  }

  openManagement(section: SectionKey): void {
    this.selectSection(section);
  }

  openRecordModal(section: SectionKey = this.activeSection): void {
    this.activeSection = section;
    this.activeView = 'gestion';
    this.resetForm();
    this.loadCurrentSection();
    this.activeModal = 'registro';
  }

  openReportModal(): void {
    this.activeView = 'reportes';
    this.activeModal = 'reporte';
  }

  closeModal(): void {
    this.activeModal = null;
  }

  refreshAll(): void {
    this.loadOverviewData();
    this.loadReferenceOptions();
    this.loadCurrentSection();
    this.loadSummary();
  }

  clearSearch(): void {
    this.searchTerm = '';
  }

  showAvailableDrivers(): void {
    this.selectSection('conductores');
    this.searchTerm = 'Disponible';
  }

  showVehicles(): void {
    this.selectSection('vehiculos');
  }

  printReport(): void {
    this.openReportModal();
  }

  printPdf(): void {
    window.print();
  }

  exportCsv(): void {
    const columns = this.currentSection.columns;
    const headers = columns.map((column) => column.label).join(',');
    const rows = this.filteredRecords.map((record) =>
      columns.map((column) => this.escapeCsv(this.displayValue(record, column.name))).join(','),
    );
    const blob = new Blob([[headers, ...rows].join('\n')], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = `${this.activeSection}-transporte-escolar.csv`;
    link.click();
    URL.revokeObjectURL(url);
  }

  loadCurrentSection(): void {
    this.loading = true;
    this.http.get<Array<Record<string, any>>>(`${this.apiUrl}/${this.activeSection}`).subscribe({
      next: (records) => {
        this.records = records;
        this.loading = false;
        this.cdr.detectChanges();
      },
      error: (error) => {
        console.error('Error cargando registros', error);
        this.records = [];
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  loadOverviewData(): void {
    forkJoin({
      estudiantes: this.http.get<Array<Record<string, any>>>(`${this.apiUrl}/estudiantes`),
      rutas: this.http.get<Array<Record<string, any>>>(`${this.apiUrl}/rutas`),
      conductores: this.http.get<Array<Record<string, any>>>(`${this.apiUrl}/conductores`),
      vehiculos: this.http.get<Array<Record<string, any>>>(`${this.apiUrl}/vehiculos`),
    }).subscribe({
      next: (data) => {
        this.allData = data;
        this.cdr.detectChanges();
      },
      error: (error) => console.error('Error cargando datos generales', error),
    });
  }

  loadSummary(): void {
    this.http.get<typeof this.resumen>(`${this.apiUrl}/resumen`).subscribe({
      next: (resumen) => {
        this.resumen = resumen;
        this.cdr.detectChanges();
      },
      error: (error) => console.error('Error cargando resumen', error),
    });
  }

  loadReferenceOptions(): void {
    this.http.get<Array<Record<string, any>>>(`${this.apiUrl}/rutas`).subscribe({
      next: (rutas) => {
        this.allData.rutas = rutas;
        this.setFieldOptions('estudiantes', 'ruta_id', rutas, 'ruta_id', 'nombre');
        this.cdr.detectChanges();
      },
      error: (error) => console.error('Error cargando rutas', error),
    });

    this.http.get<Array<Record<string, any>>>(`${this.apiUrl}/conductores`).subscribe({
      next: (conductores) => {
        this.allData.conductores = conductores;
        this.setFieldOptions('vehiculos', 'conductor_id', conductores, 'conductor_id', 'nombre');
        this.cdr.detectChanges();
      },
      error: (error) => console.error('Error cargando conductores', error),
    });
  }

  setFieldOptions(
    sectionKey: SectionKey,
    fieldName: string,
    records: Array<Record<string, any>>,
    valueKey: string,
    labelKey: string,
  ): void {
    const section = this.sections.find((item) => item.key === sectionKey);
    const field = section?.fields.find((item) => item.name === fieldName);

    if (field) {
      field.options = records.map((record) => ({
        value: record[valueKey],
        label: `${record[labelKey]} (#${record[valueKey]})`,
      }));
    }
  }

  save(): void {
    this.loading = true;
    const payload = { ...this.form };
    const request = this.editingId
      ? this.http.put(`${this.apiUrl}/${this.activeSection}/${this.editingId}`, payload)
      : this.http.post(`${this.apiUrl}/${this.activeSection}`, payload);

    request.subscribe({
      next: () => this.afterChange(),
      error: (error) => {
        console.error('Error guardando registro', error);
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  edit(record: Record<string, any>): void {
    this.editingId = Number(record[this.currentSection.idKey]);
    this.form = { ...record };
    this.activeModal = 'registro';
  }

  remove(record: Record<string, any>): void {
    const id = Number(record[this.currentSection.idKey]);

    if (!confirm('Deseas eliminar este registro?')) {
      return;
    }

    this.loading = true;
    this.http.delete(`${this.apiUrl}/${this.activeSection}/${id}`).subscribe({
      next: () => this.afterChange(),
      error: (error) => {
        console.error('Error eliminando registro', error);
        this.loading = false;
        this.cdr.detectChanges();
      },
    });
  }

  resetForm(): void {
    this.form = {};
    this.editingId = null;
  }

  displayValue(record: Record<string, any>, key: string): string {
    if (key === 'ruta_id') {
      return this.lookupLabel('estudiantes', 'ruta_id', record[key]);
    }

    if (key === 'conductor_id') {
      return this.lookupLabel('vehiculos', 'conductor_id', record[key]);
    }

    return String(record[key] ?? '');
  }

  routeName(routeId: string | number): string {
    const route = this.allData.rutas.find((record) => String(record['ruta_id']) === String(routeId));
    return route?.['nombre'] ?? `Ruta #${routeId}`;
  }

  driverName(driverId: string | number): string {
    const driver = this.allData.conductores.find((record) => String(record['conductor_id']) === String(driverId));
    return driver?.['nombre'] ?? `Conductor #${driverId}`;
  }

  routeStudentCount(routeId: string | number): number {
    return this.allData.estudiantes.filter((record) => String(record['ruta_id']) === String(routeId)).length;
  }

  routeCapacity(routeId: string | number): number {
    const vehicle = this.allData.vehiculos.find((record) => String(record['vehiculo_id']) === String(routeId));
    return Number(vehicle?.['capacidad'] ?? 0);
  }

  routeLoadPercent(routeId: string | number): number {
    const students = this.routeStudentCount(routeId);
    const totalCapacity = this.allData.vehiculos.reduce((sum, vehicle) => sum + Number(vehicle['capacidad'] || 0), 0);
    const averageCapacity = this.allData.rutas.length ? Math.round(totalCapacity / this.allData.rutas.length) : 0;
    return averageCapacity ? Math.round((students / averageCapacity) * 100) : 0;
  }

  private lookupLabel(sectionKey: SectionKey, fieldName: string, value: string | number): string {
    const section = this.sections.find((item) => item.key === sectionKey);
    const field = section?.fields.find((item) => item.name === fieldName);
    return field?.options?.find((option) => String(option.value) === String(value))?.label ?? String(value ?? '');
  }

  private afterChange(): void {
    this.resetForm();
    this.closeModal();
    this.loadOverviewData();
    this.loadReferenceOptions();
    this.loadCurrentSection();
    this.loadSummary();
  }

  private escapeCsv(value: string): string {
    const safeValue = String(value ?? '');
    return /[",\n]/.test(safeValue) ? `"${safeValue.replace(/"/g, '""')}"` : safeValue;
  }
}
