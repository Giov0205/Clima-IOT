import { Table, Column, Model, DataType, HasMany, Default } from 'sequelize-typescript';

@Table({ tableName: 'parcelas' })
class Parcela extends Model {
  @Column(DataType.STRING)
  declare nombre: string;

  @Column(DataType.STRING)
  declare ubicacion: string;

  @Column(DataType.STRING)
  declare responsable: string;

  @Column(DataType.STRING)
  declare tipo_cultivo: string;

  @Column(DataType.DATE)
  declare ultimo_riego: Date;

  @Column(DataType.DOUBLE)
  declare latitud: number;

  @Column(DataType.DOUBLE)
  declare longitud: number;

  @Default(false)
  @Column(DataType.BOOLEAN)
  declare eliminada: boolean;

}

export default Parcela;
